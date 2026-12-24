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

function spotifyRecords(): SpotifyRecord[] {
    return JSON.parse(fixtureBytes(FIXTURES.spotify).toString('utf8'))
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

function inExportKeyOrder(record: SpotifyRecord): SpotifyRecord {
    return Object.fromEntries(
        SPOTIFY_EXPORT_KEY_ORDER.map((key) => [key, record[key]])
    )
}

/** A pre-2023 export: decrypted IP and user agent, username, no audiobooks. */
function asLegacyExport(record: SpotifyRecord, index: number): SpotifyRecord {
    const legacy: SpotifyRecord = Object.fromEntries(
        Object.entries(record).filter(
            ([key]) => !key.startsWith('audiobook_') && key !== 'ip_addr'
        )
    )
    return {
        ...legacy,
        username: 'listener',
        ip_addr_decrypted: record.ip_addr,
        user_agent_decrypted: index % 2 ? 'unknown' : null,
    }
}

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
     */
    async function expectParity(files: File[]) {
        await insertFilesInDatabase(convertArrayToFileList(files))
        for (const table of COMPARED_TABLES) {
            await engine.conn.query(
                `CREATE TABLE new_${table} AS SELECT * FROM ${table}`
            )
        }

        await legacyBuildRawTable(engine, files)
        await precomputeDerivedTables(engine.conn)

        for (const table of COMPARED_TABLES) {
            const legacyColumns = await columns(table)
            expect(await columns(`new_${table}`), table).toEqual(legacyColumns)
            const names = legacyColumns
                .map(({ column_name }) => `"${column_name}"`)
                .join(', ')
            const legacy = `SELECT ${names} FROM ${table}`
            const staged = `SELECT ${names} FROM new_${table}`
            expect(await count(staged), table).toBe(await count(legacy))
            expect(await count(`${legacy} EXCEPT ALL ${staged}`), table).toBe(0)
            expect(await count(`${staged} EXCEPT ALL ${legacy}`), table).toBe(0)
        }
        return count(`SELECT * FROM ${RAW_TABLE}`)
    }

    it.each(Object.entries(FIXTURES))(
        'matches on the %s synthetic dataset',
        async (_provider, name) => {
            expect(await expectParity([fixture(name)])).toBeGreaterThan(0)
        }
    )

    it('matches on a Spotify export in the real key order', async () => {
        const records = spotifyRecords().map(inExportKeyOrder)
        await expectParity([
            spotifyFile('Streaming_History_Audio_2006.json', records),
        ])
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

    it('matches on an upload mixing every provider', async () => {
        await expectParity(Object.values(FIXTURES).map((name) => fixture(name)))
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
