// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { useStagingDB } from '../__tests__/stagingDB'
import { AppleMusicStreamProvider } from './AppleMusicStreamProvider'

function mockFile(
    buffer: ArrayBuffer,
    name: string,
    options: { type: string }
) {
    return {
        name,
        arrayBuffer: async () => buffer,
        type: options.type,
        size: buffer.byteLength,
    } as unknown as File
}

const CSV_TYPE = 'text/csv'

describe('AppleMusicStreamProvider', () => {
    const provider = new AppleMusicStreamProvider()

    it('should return correct metadata', () => {
        expect(provider.name).toBe('apple-music')
        expect(provider.displayName).toBe('Apple Music')
        expect(provider.fileContentType).toBe(CSV_TYPE)
        expect(provider.filePattern).toBeInstanceOf(RegExp)
        expect(provider.acceptedFormats).toBe('ZIP/CSV')
    })

    describe('validateFile', () => {
        it.each([
            'Apple Music Play Activity.csv',
            'apple music play activity.csv',
            'APPLE MUSIC PLAY ACTIVITY.CSV',
        ])('should return true for %s', (filename) => {
            const file = mockFile(new ArrayBuffer(0), filename, {
                type: CSV_TYPE,
            })
            expect(provider.validateFile(file)).toBe(true)
        })

        it.each([
            'AppleMusicPlayActivity.csv',
            'Apple Music.csv',
            'Apple Music Play Activity.json',
            'play_activity.csv',
        ])('should return false for %s', (filename) => {
            const file = mockFile(new ArrayBuffer(0), filename, {
                type: CSV_TYPE,
            })
            expect(provider.validateFile(file)).toBe(false)
        })
    })

    describe('staging', () => {
        const { stage } = useStagingDB()

        const HEADER =
            'Event Start Timestamp,Song Name,Album Name,Container Artist Name,Media Type,Play Duration Milliseconds,Device Type,Container Origin Type'
        const AUDIO =
            '2024-03-15T14:30:00.000Z,Never Gonna Give You Up,,,AUDIO,213000,IPHONE,'

        const csv = (...lines: string[]) =>
            new File([lines.join('\n')], 'Apple Music Play Activity.csv')

        it('maps an audio play to a stream', async () => {
            expect(await stage(provider, csv(HEADER, AUDIO))).toEqual([
                {
                    track_uri: 'apple-music:Never Gonna Give You Up',
                    track_name: 'Never Gonna Give You Up',
                    artist_name: 'Unknown Artist',
                    album_name: 'Unknown Album',
                    ts: '2024-03-15T14:30:00.000Z',
                    ms_played: 213000,
                    platform: 'IPHONE',
                },
            ])
        })

        it('keeps the album name when present', async () => {
            const [row] = await stage(
                provider,
                csv(HEADER, AUDIO.replace(',,,AUDIO', ',Album,,AUDIO'))
            )
            expect(row.album_name).toBe('Album')
        })

        it.each([
            ['videos', AUDIO.replace('AUDIO', 'VIDEO')],
            ['radio station plays', `${AUDIO}STREAM_RADIO_STATION`],
            ['plays shorter than 30 seconds', AUDIO.replace('213000', '29999')],
            ['plays with a negative duration', AUDIO.replace('213000', '-1')],
            ['plays without a duration', AUDIO.replace('213000', '')],
        ])('drops %s', async (_case, line) => {
            expect(await stage(provider, csv(HEADER, line))).toEqual([])
        })

        it('keeps plays of exactly 30 seconds', async () => {
            expect(
                await stage(
                    provider,
                    csv(HEADER, AUDIO.replace('213000', '30000'))
                )
            ).toHaveLength(1)
        })

        it.each([
            [
                'a naive timestamp',
                '2024-03-15 14:30:00',
                '2024-03-15T14:30:00.000Z',
            ],
            [
                'an offset timestamp',
                '2024-03-15T16:30:00.123+02:00',
                '2024-03-15T14:30:00.123Z',
            ],
            ['epoch milliseconds', '1710513000000', '2024-03-15T14:30:00.000Z'],
            ['text', 'yesterday', 'yesterday'],
        ])('renders %s as JS did', async (_case, value, ts) => {
            const [row] = await stage(
                provider,
                csv(HEADER, AUDIO.replace('2024-03-15T14:30:00.000Z', value))
            )
            expect(row.ts).toBe(ts)
        })

        it('renders a numeric Song Name as a DuckDB double (accepted gap)', async () => {
            // 2.5 makes read_csv type the column DOUBLE; the legacy
            // pipeline wrote String(1): '1'.
            const [row] = await stage(
                provider,
                csv(
                    HEADER,
                    AUDIO.replace('Never Gonna Give You Up', '1'),
                    AUDIO.replace('Never Gonna Give You Up', '2.5')
                )
            )
            expect(row.track_name).toBe('1.0')
        })

        it('tolerates a CSV without the optional columns', async () => {
            const rows = await stage(
                provider,
                csv(
                    'Event Start Timestamp,Song Name,Media Type,Play Duration Milliseconds',
                    '2024-03-15T14:30:00.000Z,Song,AUDIO,213000'
                )
            )
            expect(rows).toEqual([
                expect.objectContaining({
                    album_name: 'Unknown Album',
                    platform: 'Unknown Device',
                }),
            ])
        })
    })
})
