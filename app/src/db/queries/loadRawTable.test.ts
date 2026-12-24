// @vitest-environment node
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'
import * as getDB from '../getDB'
import { createTestDuckDB, type TestDuckDB } from '../__tests__/wasmDuckDB'
import { StreamProvider } from '../../streamProvider/StreamProvider'
import { loadRawTable } from './loadRawTable'
import { RAW_TABLE } from './constants'

/** Stages the JSON array it is given, typed by DuckDB's JSON inference. */
class JsonProvider extends StreamProvider {
    name = 'json'
    displayName = 'JSON'
    acceptedFormats = 'JSON'
    filePattern = /\.json$/
    fileContentType = 'application/json'
    readonly stagingSql: string = `SELECT * FROM read_json('\${file}', format = 'array')`

    readFile = vi.fn(async () => [])
    transform = vi.fn(() => [])
}

const provider = new JsonProvider()
const json = (rows: unknown[]) => ({
    file: new File([JSON.stringify(rows)], 'streams.json'),
    provider,
})
const empty = {
    file: new File(['[]'], 'empty.json'),
    provider: new (class extends JsonProvider {
        readonly stagingSql = 'SELECT 1 AS track_uri WHERE false'
    })(),
}

describe('loadRawTable', () => {
    let engine: TestDuckDB

    beforeAll(async () => {
        engine = await createTestDuckDB()
    })

    afterAll(() => {
        engine.close()
    })

    beforeEach(async () => {
        await engine.conn.query(`DROP TABLE IF EXISTS ${RAW_TABLE}`)
        vi.spyOn(getDB, 'getDB').mockResolvedValue({
            db: engine.db,
            conn: engine.conn,
        })
    })

    const columns = () =>
        engine.rows(
            `SELECT column_name, column_type FROM (DESCRIBE ${RAW_TABLE})`
        )

    it('appends every file, in order, and returns the row count', async () => {
        const count = await loadRawTable(engine.conn, [
            json([{ a: 'x' }, { a: 'y' }]),
            json([{ a: 'z' }]),
        ])

        expect(count).toBe(3)
        expect(await engine.rows(`SELECT a FROM ${RAW_TABLE}`)).toEqual([
            { a: 'x' },
            { a: 'y' },
            { a: 'z' },
        ])
    })

    it('drops the columns no stream has a value for', async () => {
        await loadRawTable(engine.conn, [
            json([{ a: 'x', never: null }]),
            json([{ a: 'y', never: null }]),
        ])

        expect(await columns()).toEqual([
            { column_name: 'a', column_type: 'VARCHAR' },
        ])
    })

    it('orders the columns by their first value, file after file', async () => {
        await loadRawTable(engine.conn, [
            json([
                { a: 'x', late: null, b: 1.5 },
                { a: 'y', late: true, b: 2.5 },
            ]),
            json([{ first_in_second_file: 'z', a: 'w' }]),
        ])

        expect(await columns()).toEqual([
            { column_name: 'a', column_type: 'VARCHAR' },
            { column_name: 'b', column_type: 'DOUBLE' },
            { column_name: 'late', column_type: 'BOOLEAN' },
            { column_name: 'first_in_second_file', column_type: 'VARCHAR' },
        ])
    })

    it("fills a column a file lacks with its type's zero value", async () => {
        await loadRawTable(engine.conn, [
            json([{ s: 'x', b: true, d: 1.5, n: null }]),
            json([{ n: 'only here' }]),
        ])

        expect(
            await engine.rows(
                `SELECT s, b, isnan(d) AS nan FROM ${RAW_TABLE} WHERE n = 'only here'`
            )
        ).toEqual([{ s: '', b: false, nan: true }])
        expect(
            await engine.rows(`SELECT n FROM ${RAW_TABLE} WHERE s = 'x'`)
        ).toEqual([{ n: null }])
    })

    it('ignores files without streams', async () => {
        expect(
            await loadRawTable(engine.conn, [empty, json([{ a: 'x' }])])
        ).toBe(1)
        expect(await columns()).toEqual([
            { column_name: 'a', column_type: 'VARCHAR' },
        ])
    })

    it('leaves music_streams_raw untouched when no file has a stream', async () => {
        await loadRawTable(engine.conn, [json([{ a: 'kept' }])])

        expect(await loadRawTable(engine.conn, [empty])).toBe(0)
        expect(await engine.rows(`SELECT a FROM ${RAW_TABLE}`)).toEqual([
            { a: 'kept' },
        ])
    })

    it('keeps the previous music_streams_raw when the rebuild fails', async () => {
        await loadRawTable(engine.conn, [json([{ a: 'kept' }, { a: 'too' }])])
        const query = engine.conn.query.bind(engine.conn)
        vi.spyOn(engine.conn, 'query').mockImplementation(async (sql) => {
            if (sql.startsWith(`INSERT INTO ${RAW_TABLE}`)) {
                throw new Error('Insert failed')
            }
            return query(sql)
        })

        await expect(
            loadRawTable(engine.conn, [json([{ b: 'new' }])])
        ).rejects.toThrow('Insert failed')

        vi.mocked(engine.conn.query).mockRestore()
        expect(await engine.rows(`SELECT a FROM ${RAW_TABLE}`)).toEqual([
            { a: 'kept' },
            { a: 'too' },
        ])
    })

    it('throws the rebuild error even when the rollback fails', async () => {
        const query = engine.conn.query.bind(engine.conn)
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.spyOn(engine.conn, 'query').mockImplementation(async (sql) => {
            if (sql.startsWith(`INSERT INTO ${RAW_TABLE}`)) {
                throw new Error('Insert failed')
            }
            if (sql === 'ROLLBACK') throw new Error('Rollback failed')
            return query(sql)
        })

        await expect(
            loadRawTable(engine.conn, [json([{ b: 'new' }])])
        ).rejects.toThrow('Insert failed')

        vi.mocked(engine.conn.query).mockRestore()
        await engine.conn.query('ROLLBACK')
    })

    it('reports each file before staging it and drops the staged tables', async () => {
        const onFileStart = vi.fn()
        const files = [json([{ a: 'x' }]), empty]

        await loadRawTable(engine.conn, files, onFileStart)

        expect(onFileStart.mock.calls).toEqual([
            [0, files[0]],
            [1, files[1]],
        ])
        expect(
            await engine.rows(
                `SELECT table_name FROM duckdb_tables() WHERE table_name LIKE 'stg_file_%'`
            )
        ).toEqual([])
    })
})
