// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { useStagingDB } from '../__tests__/stagingDB'
import { CustomStreamProvider } from './CustomStreamProvider'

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

describe('CustomStreamProvider', () => {
    const provider = new CustomStreamProvider()

    it('should return correct metadata', () => {
        expect(provider.name).toBe('custom')
        expect(provider.fileContentType).toBe(CSV_TYPE)
        expect(provider.filePattern).toBeInstanceOf(RegExp)
        expect(provider.acceptedFormats).toBe('CSV')
    })

    describe('validateFile', () => {
        it.each(['tracksy-custom.csv', 'TRACKSY-CUSTOM.CSV'])(
            'should return true for %s',
            (filename) => {
                const file = mockFile(new ArrayBuffer(0), filename, {
                    type: CSV_TYPE,
                })
                expect(provider.validateFile(file)).toBe(true)
            }
        )

        it.each([
            'custom.csv',
            'tracksy.csv',
            'tracksy-custom.json',
            'my-data.csv',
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
            'ts,track_name,artist_name,album_name,ms_played,track_uri,platform'
        const ROW =
            '2024-01-01T12:00:00Z,Song,Artist,Album,180000,custom:artist:song,web'

        const csv = (...lines: string[]) =>
            new File([lines.join('\n')], 'tracksy-custom.csv')

        it('maps a row to a stream, keeping ts as written', async () => {
            expect(await stage(provider, csv(HEADER, ROW))).toEqual([
                {
                    ts: '2024-01-01T12:00:00Z',
                    track_uri: 'custom:artist:song',
                    track_name: 'Song',
                    artist_name: 'Artist',
                    album_name: 'Album',
                    ms_played: 180000,
                    platform: 'web',
                },
            ])
        })

        it('falls back to placeholders for empty values', async () => {
            const [row] = await stage(
                provider,
                csv(HEADER, '2024-01-01T12:00:00Z,,,,180000,custom:x,')
            )
            expect(row).toMatchObject({
                track_name: 'Unknown Track',
                artist_name: 'Unknown Artist',
                album_name: 'Unknown Album',
                platform: 'Unknown Device',
            })
        })

        it('falls back to placeholders for missing columns', async () => {
            const [row] = await stage(
                provider,
                csv(
                    'ts,track_uri,ms_played',
                    '2024-01-01T12:00:00Z,custom:x,180000'
                )
            )
            expect(row).toMatchObject({
                track_name: 'Unknown Track',
                platform: 'Unknown Device',
            })
        })

        it.each([
            ['without ts', ROW.replace('2024-01-01T12:00:00Z', '')],
            ['without track_uri', ROW.replace('custom:artist:song', '')],
            ['shorter than 30 seconds', ROW.replace('180000', '29999')],
            ['with a negative ms_played', ROW.replace('180000', '-180000')],
            ['with a non-numeric ms_played', ROW.replace('180000', 'abc')],
        ])('drops rows %s', async (_case, line) => {
            expect(await stage(provider, csv(HEADER, line))).toEqual([])
        })

        it('keeps rows of exactly 30 seconds', async () => {
            expect(
                await stage(
                    provider,
                    csv(HEADER, ROW.replace('180000', '30000'))
                )
            ).toHaveLength(1)
        })

        it.each([
            ['inf', 1],
            ['40_000', 1],
            ['0x10000', 0],
        ])(
            'parses a ms_played of %s as a DuckDB double (accepted gap)',
            async (msPlayed, streams) => {
                // JS Number() read 'inf' and '40_000' as NaN, '0x10000' as 65536.
                expect(
                    await stage(
                        provider,
                        csv(HEADER, ROW.replace('180000', msPlayed))
                    )
                ).toHaveLength(streams)
            }
        )

        it('reads a header in another case (accepted gap)', async () => {
            // The legacy pipeline read r.ts, undefined for a TS column.
            expect(
                await stage(provider, csv(HEADER.toUpperCase(), ROW))
            ).toHaveLength(1)
        })

        it('explains a file it cannot parse', async () => {
            const notUtf8 = new File(
                [`${HEADER}\n`, new Uint8Array([0xff, 0xfe, 0x2c, 0x0a])],
                'tracksy-custom.csv'
            )
            await expect(stage(provider, notUtf8)).rejects.toThrow(
                'Failed to parse custom CSV'
            )
        })
    })
})
