// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { useStagingDB } from '../__tests__/stagingDB'
import { DeezerStreamProvider } from './DeezerStreamProvider'

/**
 * Mock file with arrayBuffer support (JSDOM does not implement File.arrayBuffer fully)
 */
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

const XLSX_TYPE =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

describe('DeezerStreamProvider', () => {
    const provider = new DeezerStreamProvider()

    it('should return correct metadata', () => {
        expect(provider.name).toBe('deezer')
        expect(provider.displayName).toBe('Deezer')
        expect(provider.fileContentType).toBe(XLSX_TYPE)
        expect(provider.filePattern).toBeInstanceOf(RegExp)
        expect(provider.acceptedFormats).toBe('XLSX')
    })

    describe('validateFile', () => {
        it.each([
            'deezer-data_1234567890.xlsx',
            'deezer-data_0000000000.xlsx',
            'DEEZER-DATA_9999999999.xlsx',
            'deezer-data_250.xlsx',
            'deezer-data_123.xlsx',
            'deezer-data_12345678901.xlsx',
        ])(
            'should return true for %s as it matches Deezer filename pattern',
            (filename) => {
                const file = mockFile(new ArrayBuffer(0), filename, {
                    type: XLSX_TYPE,
                })
                expect(provider.validateFile(file)).toBe(true)
            }
        )

        it.each([
            'deezer_data_1234567890.xlsx',
            'Streaming_History_Audio_2024.json',
            'deezer-data_1234567890.json',
        ])(
            'should return false for %s as it does not match Deezer filename pattern',
            (filename) => {
                const file = mockFile(new ArrayBuffer(0), filename, {
                    type: XLSX_TYPE,
                })
                expect(provider.validateFile(file)).toBe(false)
            }
        )
    })

    describe('staging', () => {
        const { stage, file, columns } = useStagingDB({ excel: true })

        const ROW = {
            'Song Title': `'Never Gonna Give You Up'`,
            Artist: `'Rick Astley'`,
            ISRC: `'GBAYE8800243'`,
            'Album Title': `'Whenever You Need Somebody'`,
            'IP Address': `'192.168.0.1'`,
            'Listening Time': `'213'`,
            'Platform Name': `'web'`,
            'Platform Model': `''`,
            Date: `'2024-10-24 23:00:00'`,
        }

        /** An export whose listening history holds one row per override. */
        const xlsx = (...overrides: Record<string, string | undefined>[]) => {
            const rows = overrides.map((override) =>
                Object.entries({ ...ROW, ...override })
                    .filter(([, value]) => value !== undefined)
                    .map(([column, value]) => `${value} AS "${column}"`)
                    .join(', ')
            )
            return file(
                rows.map((row) => `SELECT ${row}`).join(' UNION ALL '),
                'deezer-data_1234567890.xlsx',
                "FORMAT xlsx, SHEET '10_listeningHistory', HEADER true"
            )
        }

        it('maps a listening history row to a stream', async () => {
            expect(await stage(provider, xlsx({}))).toEqual([
                {
                    track_uri: 'GBAYE8800243',
                    track_name: 'Never Gonna Give You Up',
                    artist_name: 'Rick Astley',
                    album_name: 'Whenever You Need Somebody',
                    ts: '2024-10-24T23:00:00Z',
                    ms_played: 213000,
                    ip_addr: '192.168.0.1',
                    platform: 'web',
                },
            ])
        })

        it('reads a numeric Listening Time cell', async () => {
            const [row] = await stage(
                provider,
                xlsx({ 'Listening Time': '173::DOUBLE' })
            )
            expect(row.ms_played).toBe(173000)
        })

        it.each([
            ['shorter than 30 seconds', { 'Listening Time': `'29'` }],
            ['with an empty Listening Time', { 'Listening Time': `''` }],
            ['with a negative Listening Time', { 'Listening Time': `'-60'` }],
            ['with a non-numeric Listening Time', { 'Listening Time': `'x'` }],
            ['without an ISRC', { ISRC: 'NULL::VARCHAR' }],
            ['without a title', { 'Song Title': 'NULL::VARCHAR' }],
        ])('drops streams %s', async (_case, override) => {
            expect(await stage(provider, xlsx(override))).toEqual([])
        })

        it('keeps streams of exactly 30 seconds', async () => {
            expect(
                await stage(provider, xlsx({ 'Listening Time': `'30'` }))
            ).toHaveLength(1)
        })

        it('leaves out ip_addr and platform when the sheet lacks them', async () => {
            await stage(
                provider,
                xlsx({ 'IP Address': undefined, 'Platform Name': undefined })
            )

            expect((await columns()).map((c) => c.column_name)).toEqual([
                'track_uri',
                'track_name',
                'artist_name',
                'album_name',
                'ts',
                'ms_played',
            ])
        })

        it.each([
            ['without a Date', [{}, { Date: 'NULL::VARCHAR' }]],
            ['with a numeric Date', [{ Date: '45589::DOUBLE' }]],
        ])(
            'fails the import on a kept row %s, as before',
            async (_case, rows) => {
                await expect(stage(provider, xlsx(...rows))).rejects.toThrow(
                    'Failed to read Deezer export'
                )
            }
        )

        it.each([
            ['inf', 1],
            ['1_000', 1],
            ['0x100', 0],
        ])(
            'parses a Listening Time of %s as a DuckDB double (accepted gap)',
            async (listeningTime, streams) => {
                // JS Number() read 'inf' and '1_000' as NaN, '0x100' as 256.
                expect(
                    await stage(
                        provider,
                        xlsx({ 'Listening Time': `'${listeningTime}'` })
                    )
                ).toHaveLength(streams)
            }
        )

        it('explains a file without the listening history sheet', async () => {
            const other = file(
                `SELECT 'x' AS a`,
                'deezer-data_1234567890.xlsx',
                "FORMAT xlsx, SHEET 'other'"
            )
            await expect(stage(provider, other)).rejects.toThrow(
                'Failed to read Deezer export: sheet "10_listeningHistory" not found.'
            )
        })
    })
})
