// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { useStagingDB } from '../__tests__/stagingDB'
import { JellyFinStreamProvider } from './JellyFinStreamProvider'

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

describe('JellyFinStreamProvider', () => {
    const provider = new JellyFinStreamProvider()

    it('should return correct metadata', () => {
        expect(provider.name).toBe('jellyfin')
        expect(provider.displayName).toBe('JellyFin')
        expect(provider.fileContentType).toBe(CSV_TYPE)
        expect(provider.filePattern).toBeInstanceOf(RegExp)
        expect(provider.acceptedFormats).toBe('CSV')
    })

    describe('validateFile', () => {
        it.each(['playback_report.csv', 'PLAYBACK_REPORT.CSV'])(
            'should return true for %s',
            (filename) => {
                const file = mockFile(new ArrayBuffer(0), filename, {
                    type: CSV_TYPE,
                })
                expect(provider.validateFile(file)).toBe(true)
            }
        )

        it.each(['report.csv', 'playback.csv', 'playback_report.json'])(
            'should return false for %s',
            (filename) => {
                const file = mockFile(new ArrayBuffer(0), filename, {
                    type: CSV_TYPE,
                })
                expect(provider.validateFile(file)).toBe(false)
            }
        )
    })

    describe('staging', () => {
        const { stage, columns } = useStagingDB()

        const HEADER =
            'DateCreated,UserId,ItemId,ItemType,ItemName,PlaybackMethod,ClientName,DeviceName,PlayDuration'
        const AUDIO =
            '2024-10-24 23:00:00,user,abc123,Audio,Never Gonna Give You Up,DirectPlay,Jellyfin Web,Firefox,213'

        const csv = (...lines: string[]) =>
            new File([lines.join('\n')], 'playback_report.csv')

        it('maps an audio playback to a stream', async () => {
            expect(await stage(provider, csv(HEADER, AUDIO))).toEqual([
                {
                    track_uri: 'jellyfin:abc123',
                    track_name: 'Never Gonna Give You Up',
                    artist_name: '',
                    album_name: '',
                    ts: '2024-10-24T23:00:00.000Z',
                    ms_played: 213000,
                    platform: 'Jellyfin Web',
                },
            ])
        })

        it.each([
            ['movies', AUDIO.replace(',Audio,', ',Movie,')],
            [
                'playbacks shorter than 30 seconds',
                AUDIO.replace(/,213$/, ',29'),
            ],
            [
                'playbacks with a negative duration (Swiftfin bug)',
                AUDIO.replace(/,213$/, ',-213'),
            ],
            ['playbacks with a zero duration', AUDIO.replace(/,213$/, ',0')],
        ])('drops %s', async (_case, line) => {
            expect(await stage(provider, csv(HEADER, line))).toEqual([])
        })

        it('keeps playbacks of exactly 30 seconds', async () => {
            expect(
                await stage(
                    provider,
                    csv(HEADER, AUDIO.replace(/,213$/, ',30'))
                )
            ).toHaveLength(1)
        })

        it.each([
            ['a timestamp', '2024-10-24 23:00:00', '2024-10-24T23:00:00.000Z'],
            ['text', '24/10/2024 23:00', '24/10/2024T23:00Z'],
        ])(
            'renders a DateCreated read as %s as JS did',
            async (_case, value, ts) => {
                const [row] = await stage(
                    provider,
                    csv(HEADER, AUDIO.replace('2024-10-24 23:00:00', value))
                )
                expect(row.ts).toBe(ts)
            }
        )

        it('leaves out platform when the report has no ClientName', async () => {
            const rows = await stage(
                provider,
                csv(
                    'DateCreated,ItemId,ItemType,ItemName,PlayDuration',
                    '2024-10-24 23:00:00,abc123,Audio,Song,213'
                )
            )

            expect(rows).toHaveLength(1)
            expect((await columns()).map((c) => c.column_name)).not.toContain(
                'platform'
            )
        })

        it('renders a missing ItemId or DateCreated column as null (accepted gap)', async () => {
            // The legacy JS transform rendered them as undefined.
            const [row] = await stage(
                provider,
                csv('ItemType,ItemName,PlayDuration', 'Audio,Song,213')
            )

            expect(row).toMatchObject({
                track_uri: 'jellyfin:null',
                ts: 'nullZ',
            })
        })
    })
})
