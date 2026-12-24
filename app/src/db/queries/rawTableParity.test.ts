// @vitest-environment node
/**
 * Parity between the production ingestion pipeline and the frozen legacy JS
 * pipeline (./__tests__/legacyPipeline.ts), both run on DuckDB WASM.
 *
 * Fixtures in src/fixtures/synthetic-datasets were generated with:
 *   moon run synthetic-datasets:generate -- 100 --all-providers --seed 42 \
 *       --reference-date 2026-01-15T01:02:03 -o <dir>
 * keeping one file per provider (Apple: the bare CSV, Spotify: the bare JSON).
 *
 * Deezer files need DuckDB's excel extension, downloaded on first use, as the
 * app itself does at boot.
 */
import { readFileSync } from 'node:fs'
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'
import * as getDB from '../getDB'
import * as dataSignal from '../dataSignal'
import * as precompute from '../precompute'
import { precomputeDerivedTables } from '../precompute'
import { createTestDuckDB, type TestDuckDB } from '../__tests__/wasmDuckDB'
import { convertArrayToFileList } from '../../utils/convertArrayToFileList'
import { insertFilesInDatabase } from './insertFilesInDatabase'
import { legacyBuildRawTable } from './__tests__/legacyPipeline'
import {
    ARTIST_FIRST_YEAR_TABLE,
    DAILY_STREAM_COUNTS_TABLE,
    RAW_TABLE,
    STREAM_SESSIONS_TABLE,
    SUMMARIZE_CACHE_TABLE,
    TABLE,
} from './constants'

const COMPARED_TABLES = [
    RAW_TABLE,
    TABLE,
    DAILY_STREAM_COUNTS_TABLE,
    ARTIST_FIRST_YEAR_TABLE,
    STREAM_SESSIONS_TABLE,
    SUMMARIZE_CACHE_TABLE,
]

const FIXTURES = {
    spotify: 'Streaming_History_Audio_2006_100.json',
    deezer: 'deezer-data_100.xlsx',
    appleMusic: 'Apple Music Play Activity.csv',
    jellyfin: 'playback_report.csv',
    custom: 'tracksy-custom.csv',
} as const

function fixtureBytes(name: string): Buffer {
    return readFileSync(
        new URL(`../../fixtures/synthetic-datasets/${name}`, import.meta.url)
    )
}

function fixture(name: string, as = name): File {
    return new File([new Uint8Array(fixtureBytes(name))], as)
}

type SpotifyRecord = Record<string, unknown>

/** The Spotify fixture's records, keys in the order of a real export. */
function spotifyRecords(): SpotifyRecord[] {
    return JSON.parse(fixtureBytes(FIXTURES.spotify).toString('utf8')).map(
        (record: SpotifyRecord) => inOrder(record, SPOTIFY_EXPORT_KEY_ORDER)
    )
}

function spotifyFile(name: string, records: SpotifyRecord[]): File {
    return new File([JSON.stringify(records)], name)
}

function chunk<T>(items: T[], parts: number): T[][] {
    const size = Math.ceil(items.length / parts)
    return Array.from({ length: parts }, (_, i) =>
        items.slice(i * size, (i + 1) * size)
    )
}

/** Key order of a real Spotify export (the generator sorts keys). */
const SPOTIFY_EXPORT_KEY_ORDER = [
    'ts',
    'platform',
    'ms_played',
    'conn_country',
    'ip_addr',
    'master_metadata_track_name',
    'master_metadata_album_artist_name',
    'master_metadata_album_album_name',
    'spotify_track_uri',
    'episode_name',
    'episode_show_name',
    'spotify_episode_uri',
    'audiobook_title',
    'audiobook_uri',
    'audiobook_chapter_uri',
    'audiobook_chapter_title',
    'reason_start',
    'reason_end',
    'shuffle',
    'skipped',
    'offline',
    'offline_timestamp',
    'incognito_mode',
]

/** Key order of a pre-2023 export: no audiobooks, decrypted IP. */
const SPOTIFY_LEGACY_EXPORT_KEY_ORDER = [
    'ts',
    'username',
    'platform',
    'ms_played',
    'conn_country',
    'ip_addr_decrypted',
    'user_agent_decrypted',
    ...SPOTIFY_EXPORT_KEY_ORDER.slice(5).filter(
        (key) => !key.startsWith('audiobook_')
    ),
]

function inOrder(record: SpotifyRecord, keys: string[]): SpotifyRecord {
    return Object.fromEntries(keys.map((key) => [key, record[key]]))
}

function asLegacyExport(record: SpotifyRecord, index: number): SpotifyRecord {
    return inOrder(
        {
            ...record,
            username: 'listener',
            ip_addr_decrypted: record.ip_addr,
            user_agent_decrypted: index % 2 ? 'unknown' : null,
        },
        SPOTIFY_LEGACY_EXPORT_KEY_ORDER
    )
}

const realOrderSpotifyFile = () =>
    spotifyFile('Streaming_History_Audio_2006_100.json', spotifyRecords())

describe('music_streams_raw parity with the legacy JS pipeline', () => {
    let engine: TestDuckDB

    beforeAll(async () => {
        engine = await createTestDuckDB()
        await engine.conn.query('INSTALL excel; LOAD excel;')
    })

    afterAll(() => {
        engine.close()
    })

    beforeEach(() => {
        vi.spyOn(getDB, 'getDB').mockResolvedValue({
            db: engine.db,
            conn: engine.conn,
        })
        vi.spyOn(dataSignal, 'dispatchDataLoaded').mockImplementation(() => {})
        vi.spyOn(console, 'debug').mockImplementation(() => {})
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(async () => {
        for (const table of COMPARED_TABLES) {
            await engine.conn.query(`DROP TABLE IF EXISTS ${table}`)
            await engine.conn.query(`DROP TABLE IF EXISTS new_${table}`)
        }
    })

    async function columns(table: string) {
        return engine.rows(
            `SELECT column_name, column_type FROM (DESCRIBE ${table})`
        )
    }

    /**
     * The fixture rewritten by DuckDB: `read` is the reader call for
     * `'${source}'`, `projection` what to select from it, `options` the COPY
     * options of the rewritten file.
     */
    async function rewritten(
        name: string,
        read: string,
        projection: string,
        options: string
    ): Promise<File> {
        const source = `_source_${name}`
        await engine.db.registerFileBuffer(
            source,
            new Uint8Array(fixtureBytes(name))
        )
        try {
            const bytes = engine.copyTo(
                `SELECT ${projection} FROM ${read.replace('${source}', source)}`,
                name,
                options
            )
            return new File([new Uint8Array(bytes)], name)
        } finally {
            await engine.db.dropFile(source)
        }
    }

    async function count(sql: string): Promise<number> {
        const [row] = await engine.rows(
            `SELECT count(*)::INTEGER AS n FROM (${sql})`
        )
        return row.n as number
    }

    /**
     * Runs the production pipeline then the legacy one on the same files and
     * asserts every table they leave behind is identical: same columns in the
     * same order with the same types, same rows (as a multiset).
     *
     * `anyColumnOrder` only compares the columns as a set; `legacyValue` maps
     * a column to the SQL expression of its expected value in the staged
     * tables, for the documented gaps; `tables` restricts the comparison.
     */
    async function expectParity(
        files: File[],
        {
            anyColumnOrder = false,
            legacyValue = {},
            tables = COMPARED_TABLES,
        }: {
            anyColumnOrder?: boolean
            legacyValue?: Record<string, string>
            tables?: string[]
        } = {}
    ) {
        await insertFilesInDatabase(convertArrayToFileList(files))
        for (const table of tables) {
            await engine.conn.query(
                `CREATE OR REPLACE TABLE new_${table} AS SELECT * FROM ${table}`
            )
        }

        await legacyBuildRawTable(engine, files)
        await precomputeDerivedTables(engine.conn)

        for (const table of tables) {
            const legacyColumns = await columns(table)
            const stagedColumns = await columns(`new_${table}`)
            if (anyColumnOrder) {
                expect(stagedColumns, table).toEqual(
                    expect.arrayContaining(legacyColumns)
                )
                expect(stagedColumns, table).toHaveLength(legacyColumns.length)
            } else {
                expect(stagedColumns, table).toEqual(legacyColumns)
            }
            const names = legacyColumns.map(({ column_name }) =>
                String(column_name)
            )
            const legacy = `SELECT ${names
                .map((name) => `"${name}"`)
                .join(', ')} FROM ${table}`
            const staged = `SELECT ${names
                .map((name) =>
                    (table === RAW_TABLE || table === TABLE) &&
                    legacyValue[name]
                        ? `${legacyValue[name]} AS "${name}"`
                        : `"${name}"`
                )
                .join(', ')} FROM new_${table}`
            expect(await count(staged), table).toBe(await count(legacy))
            expect(await count(`${legacy} EXCEPT ALL ${staged}`), table).toBe(0)
            expect(await count(`${staged} EXCEPT ALL ${legacy}`), table).toBe(0)
        }
        return count(`SELECT * FROM ${RAW_TABLE}`)
    }

    it.each(Object.entries(FIXTURES).filter(([p]) => p !== 'spotify'))(
        'matches on the %s synthetic dataset',
        async (_provider, name) => {
            expect(await expectParity([fixture(name)])).toBeGreaterThan(0)
        }
    )

    it('matches on the spotify synthetic dataset, in the real key order', async () => {
        expect(await expectParity([realOrderSpotifyFile()])).toBeGreaterThan(0)
    })

    it('orders Spotify columns as a real export, whatever the file key order (documented gap)', async () => {
        // The generator sorts keys alphabetically; the legacy pipeline kept
        // that order, the staging SQL always uses the real export's.
        await expectParity([fixture(FIXTURES.spotify)], {
            anyColumnOrder: true,
        })
        const legacyOrder = await columns(RAW_TABLE)
        const stagedOrder = await columns(`new_${RAW_TABLE}`)
        expect(stagedOrder).not.toEqual(legacyOrder)
        expect(stagedOrder.slice(0, 3).map((c) => c.column_name)).toEqual([
            'ts',
            'platform',
            'ms_played',
        ])
    })

    it('reads a key missing from some records of a Spotify file as NULL (documented gap)', async () => {
        // The legacy Arrow builder wrote a missing key as '' (VARCHAR).
        const records = spotifyRecords().map((record, i) =>
            i % 3
                ? record
                : Object.fromEntries(
                      Object.entries(record).filter(
                          ([key]) => key !== 'reason_end'
                      )
                  )
        )
        await expectParity(
            [spotifyFile('Streaming_History_Audio_2006.json', records)],
            { legacyValue: { reason_end: `coalesce(reason_end, '')` } }
        )
        expect(
            await count(
                `SELECT * FROM new_${RAW_TABLE} WHERE reason_end IS NULL`
            )
        ).toBeGreaterThan(0)
    })

    it('matches on Spotify records holding values of unexpected JSON types', async () => {
        // The first record keeps every column's type, as the legacy Arrow
        // inference took it from the first value.
        const unexpected: [string, unknown[]][] = [
            ['ts', [5, true, {}, []]],
            ['spotify_track_uri', [5, false, {}]],
            ['master_metadata_track_name', [5, true, ['a']]],
            ['master_metadata_album_artist_name', [5, {}]],
            ['master_metadata_album_album_name', [5, []]],
            ['ms_played', ['40000', true, {}, [40000]]],
            ['shuffle', ['yes', '', '1', ' 2 ', 0, 2, 0.5, [], {}]],
            ['skipped', ['true', 'false', 1, 0]],
            ['offline', ['0', 'x', 3]],
            ['incognito_mode', ['', 1]],
            [
                'offline_timestamp',
                ['12', '', ' ', '\t7\n', 'x', true, false, {}, '-1.5e3'],
            ],
            ['reason_end', [5, true, 2.5, -0]],
            ['platform', [7, false]],
        ]
        const records = spotifyRecords()
        let index = 1
        for (const [key, values] of unexpected) {
            for (const value of values) records[index++][key] = value
        }

        const rows = await expectParity([
            spotifyFile('Streaming_History_Audio_2006.json', records),
        ])
        expect(rows).toBeLessThan(
            records.filter((r) => r.spotify_track_uri !== null).length
        )
        expect(
            await count(
                `SELECT * FROM new_${RAW_TABLE} WHERE isnan(offline_timestamp)`
            )
        ).toBeGreaterThan(0)
    })

    it('applies every Spotify filter, as the legacy pipeline did', async () => {
        const filters: [string, SpotifyRecord][] = [
            [
                'podcast episode',
                {
                    spotify_track_uri: null,
                    master_metadata_track_name: null,
                    master_metadata_album_artist_name: null,
                    master_metadata_album_album_name: null,
                    episode_name: 'Episode',
                    episode_show_name: 'Show',
                    spotify_episode_uri: 'spotify:episode:1',
                },
            ],
            ['no track name', { master_metadata_track_name: null }],
            ['no artist name', { master_metadata_album_artist_name: null }],
            ['no album name', { master_metadata_album_album_name: null }],
            ['no timestamp', { ts: null }],
            ['shorter than 30 s', { ms_played: 29999 }],
        ]
        const records = spotifyRecords()
        // The fixture's only invalid streams are the short ones.
        const all = records.filter(
            (record) => Number(record.ms_played) >= 30000
        ).length
        for (const [i, [, override]] of filters.entries()) {
            const index = 1 + 2 * i
            expect(records[index].ms_played).toBeGreaterThanOrEqual(30000)
            records[index] = { ...records[index], ...override }
        }

        expect(
            await expectParity([
                spotifyFile('Streaming_History_Audio_2006.json', records),
            ])
        ).toBe(all - filters.length)
    })

    it('matches on a Spotify export split across several files', async () => {
        const files = chunk(spotifyRecords(), 4).map((records, i) =>
            spotifyFile(
                `Streaming_History_Audio_2006-2026_${i + 1}.json`,
                records
            )
        )
        await expectParity(files)
    })

    it('matches when Spotify files come from exports with different keys', async () => {
        const [older, newer] = chunk(spotifyRecords(), 2)
        await expectParity([
            spotifyFile(
                'Streaming_History_Audio_2006-2010_1.json',
                older.map(asLegacyExport)
            ),
            spotifyFile('Streaming_History_Audio_2010-2026_2.json', newer),
        ])
    })

    it.each([
        ['an empty Spotify file', '', false],
        ['an empty Spotify file next to a valid one', '', true],
        ['a Spotify file with a null record', '[null]', false],
        [
            'a Spotify file with a null record next to a valid one',
            '[null]',
            true,
        ],
    ])(
        'fails on %s, as the legacy pipeline did',
        async (_case, content, withValid) => {
            const files = [
                ...(withValid ? [realOrderSpotifyFile()] : []),
                new File([content], 'Streaming_History_Audio_2005.json'),
            ]

            await expect(
                insertFilesInDatabase(convertArrayToFileList(files))
            ).rejects.toThrow()
            await expect(legacyBuildRawTable(engine, files)).rejects.toThrow()
        }
    )

    it('matches on an upload mixing every provider', async () => {
        await expectParity([
            realOrderSpotifyFile(),
            ...Object.values(FIXTURES)
                .filter((name) => name !== FIXTURES.spotify)
                .map((name) => fixture(name)),
        ])
    })

    it('matches when the Deezer sheet lacks optional columns', async () => {
        const deezer = await rewritten(
            FIXTURES.deezer,
            `read_xlsx('\${source}', sheet = '10_listeningHistory')`,
            `* EXCLUDE ("IP Address", "Platform Name")`,
            "FORMAT xlsx, SHEET '10_listeningHistory', HEADER true"
        )
        await expectParity([deezer])
        await expectParity([realOrderSpotifyFile(), deezer])
    })

    it.each([
        [
            'naive timestamps',
            // Through epoch milliseconds: strftime and casts of a TIMESTAMPTZ
            // depend on whether ICU is loaded and on the host time zone.
            `* REPLACE (strftime(epoch_ms(epoch_ms("Event Start Timestamp")), '%Y-%m-%d %H:%M:%S') AS "Event Start Timestamp")`,
        ],
        [
            'epoch milliseconds',
            `* REPLACE (epoch_ms("Event Start Timestamp") AS "Event Start Timestamp")`,
        ],
        [
            'no optional column',
            `* EXCLUDE ("Album Name", "Device Type", "Container Origin Type")`,
        ],
    ])('matches on an Apple Music CSV with %s', async (_case, projection) => {
        const apple = await rewritten(
            FIXTURES.appleMusic,
            `read_csv('\${source}', header = true)`,
            projection,
            'FORMAT csv, HEADER true'
        )
        await expectParity([apple])
        await expectParity([realOrderSpotifyFile(), apple])
    })

    it('applies every Apple Music filter, as the legacy pipeline did', async () => {
        // Plays whose duration is a multiple of 7 become videos.
        const apple = await rewritten(
            FIXTURES.appleMusic,
            `read_csv('\${source}', header = true)`,
            `* REPLACE (if("Play Duration Milliseconds" % 7 = 0, 'VIDEO', "Media Type") AS "Media Type")`,
            'FORMAT csv, HEADER true'
        )
        await engine.db.registerFileBuffer(
            '_apple.csv',
            new Uint8Array(fixtureBytes(FIXTURES.appleMusic))
        )
        const plays = `SELECT * FROM read_csv('_apple.csv', header = true)`
        const radio = `${plays} WHERE "Container Origin Type" = 'STREAM_RADIO_STATION'`
        const short = `${plays} WHERE "Container Origin Type" IS NULL AND "Play Duration Milliseconds" < 30000`
        const video = `${plays} WHERE "Container Origin Type" IS NULL AND "Play Duration Milliseconds" >= 30000 AND "Play Duration Milliseconds" % 7 = 0`
        const total = await count(plays)
        const removed = [
            await count(radio),
            await count(short),
            await count(video),
        ]
        await engine.db.dropFile('_apple.csv')

        expect(removed.every((n) => n > 0)).toBe(true)
        expect(await expectParity([apple])).toBe(
            total - removed.reduce((a, b) => a + b, 0)
        )
    })

    it('matches on an Apple Music CSV with text timestamps, before precompute', async () => {
        // Neither pipeline gets past precompute's ts cast with such values.
        vi.spyOn(precompute, 'precomputeDerivedTables').mockResolvedValue()
        const apple = await rewritten(
            FIXTURES.appleMusic,
            `read_csv('\${source}', header = true)`,
            `* REPLACE ('at ' || "Event Start Timestamp" AS "Event Start Timestamp")`,
            'FORMAT csv, HEADER true'
        )
        await expectParity([apple], { tables: [RAW_TABLE] })
    })

    /** Both pipelines, precompute included, fail on the files. */
    async function expectBothReject(files: File[], error: RegExp) {
        await expect(
            insertFilesInDatabase(convertArrayToFileList(files))
        ).rejects.toThrow(error)
        await expect(
            legacyBuildRawTable(engine, files).then(() =>
                precomputeDerivedTables(engine.conn)
            )
        ).rejects.toThrow(error)
    }

    it.each([
        [
            'UTC timestamps',
            `* REPLACE (if("Play Duration Milliseconds" % 11 = 0, NULL, "Event Start Timestamp") AS "Event Start Timestamp")`,
        ],
        [
            'naive timestamps',
            `* REPLACE (if("Play Duration Milliseconds" % 11 = 0, NULL, strftime(epoch_ms(epoch_ms("Event Start Timestamp")), '%Y-%m-%d %H:%M:%S')) AS "Event Start Timestamp")`,
        ],
    ])(
        'fails on an Apple Music CSV with %s and blank cells, as the legacy pipeline did',
        async (_case, projection) => {
            // A kept play without a timestamp gets ts '', which precompute
            // cannot cast.
            const apple = await rewritten(
                FIXTURES.appleMusic,
                `read_csv('\${source}', header = true)`,
                projection,
                'FORMAT csv, HEADER true'
            )
            await expectBothReject([apple], /Conversion Error/)
        }
    )

    it.each([
        [
            'epoch milliseconds',
            `* REPLACE (epoch_ms("DateCreated") AS "DateCreated")`,
        ],
        ['no ClientName', `* EXCLUDE ("ClientName")`],
    ])('matches on a JellyFin report with %s', async (_case, projection) => {
        const jellyfin = await rewritten(
            FIXTURES.jellyfin,
            `read_csv('\${source}', header = true)`,
            projection,
            'FORMAT csv, HEADER true'
        )
        await expectParity([jellyfin])
        await expectParity([realOrderSpotifyFile(), jellyfin])
    })

    it('matches on a JellyFin report with text dates, before precompute', async () => {
        // Neither pipeline gets past precompute's ts cast with such values.
        vi.spyOn(precompute, 'precomputeDerivedTables').mockResolvedValue()
        const jellyfin = await rewritten(
            FIXTURES.jellyfin,
            `read_csv('\${source}', header = true)`,
            `* REPLACE (strftime("DateCreated", '%d/%m/%Y %H:%M') AS "DateCreated")`,
            'FORMAT csv, HEADER true'
        )
        await expectParity([jellyfin], { tables: [RAW_TABLE] })
    })

    it('fails on a JellyFin report with blank dates, as the legacy pipeline did', async () => {
        // A kept playback without a date gets ts 'nullZ', which precompute
        // cannot cast.
        const jellyfin = await rewritten(
            FIXTURES.jellyfin,
            `read_csv('\${source}', header = true)`,
            `* REPLACE (if("PlayDuration" % 11 = 0, NULL, "DateCreated") AS "DateCreated")`,
            'FORMAT csv, HEADER true'
        )
        await expectBothReject([jellyfin], /Conversion Error/)
    })

    it('matches on a custom CSV without optional columns', async () => {
        const custom = await rewritten(
            FIXTURES.custom,
            `read_csv('\${source}', header = true, all_varchar = true)`,
            `* EXCLUDE (album_name, platform)`,
            'FORMAT csv, HEADER true'
        )
        await expectParity([custom])
        await expectParity([realOrderSpotifyFile(), custom])
    })

    it('matches when some files hold no stream', async () => {
        await expectParity([
            spotifyFile('Streaming_History_Audio_2005.json', []),
            fixture(FIXTURES.custom),
        ])
    })

    it('keeps the previous tables when no file holds a stream', async () => {
        await insertFilesInDatabase(
            convertArrayToFileList([fixture(FIXTURES.custom)])
        )
        const before = await count(`SELECT * FROM ${RAW_TABLE}`)

        await expect(
            insertFilesInDatabase(
                convertArrayToFileList([
                    spotifyFile('Streaming_History_Audio_2005.json', []),
                ])
            )
        ).rejects.toThrow('No valid stream records found')

        expect(await count(`SELECT * FROM ${RAW_TABLE}`)).toBe(before)
    })
})
