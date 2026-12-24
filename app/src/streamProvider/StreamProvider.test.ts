// @vitest-environment node
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    it,
    expect,
    vi,
} from 'vitest'
import { StreamProvider } from './StreamProvider'
import type { StreamRecord } from './types'
import { devBus } from '../devToolbar/devBus'
import * as getDB from '../db/getDB'
import { createTestDuckDB, type TestDuckDB } from '../db/__tests__/wasmDuckDB'
import { stagedRecords } from './__tests__/stagedRecords'

class StagedProvider extends StreamProvider {
    name = 'staged'
    displayName = 'Staged Provider'
    acceptedFormats = 'JSON'
    filePattern = /\.json$/
    fileContentType = 'application/json'
    readonly stagingSql = `SELECT * FROM read_json(\${file}, format = 'array') WHERE ms_played >= 30000`

    readFile = vi.fn(async () => [])
    transform = vi.fn(() => [])

    protected stagingError(error: unknown): Error {
        return new Error('Not a staged export', { cause: error })
    }
}

class RecordsProvider extends StreamProvider<{ foo: string }> {
    name = 'records'
    displayName = 'Records Provider'
    acceptedFormats = 'TestFormat'
    filePattern = /.*/
    fileContentType = 'application/json'

    readFile = vi.fn(async () => [{ foo: 'bar' }])

    transform = vi.fn(() => [
        {
            track_uri: 'uri',
            track_name: 'track',
            artist_name: 'artist',
            album_name: 'album',
            ts: '2006-04-23',
            ms_played: 40000,
            platform: 'dummy',
            extra: 'should be preserved',
        } satisfies StreamRecord & { extra: string },
        {
            track_uri: 'uri',
            track_name: 'too short',
            artist_name: 'artist',
            album_name: 'album',
            ts: '2006-04-23',
            ms_played: 29999,
            platform: 'dummy',
        },
        {
            track_uri: null,
            track_name: 'podcast',
            ts: '2006-04-23',
            ms_played: 40000,
        } as unknown as StreamRecord,
    ])
}

describe('processFile with a staging SQL file', () => {
    let engine: TestDuckDB

    beforeAll(async () => {
        engine = await createTestDuckDB()
    })

    afterAll(() => {
        engine.close()
    })

    beforeEach(() => {
        vi.spyOn(getDB, 'getDB').mockResolvedValue({
            db: engine.db,
            conn: engine.conn,
        })
    })

    const file = (content: unknown, name = "Bob's history.json") =>
        new File([JSON.stringify(content)], name)

    it('stages the rows the SQL selects into the given table', async () => {
        const provider = new StagedProvider()

        const count = await provider.processFile(
            file([
                { track_uri: 'a', ms_played: 30000 },
                { track_uri: 'b', ms_played: 29999 },
            ]),
            'stg_unit'
        )

        expect(count).toBe(1)
        expect(
            await engine.rows('SELECT track_uri, ms_played FROM stg_unit')
        ).toEqual([{ track_uri: 'a', ms_played: 30000n }])
    })

    it('registers the file under a generated name and drops it afterwards', async () => {
        const registerSpy = vi.spyOn(engine.db, 'registerFileHandle')
        const dropSpy = vi.spyOn(engine.db, 'dropFile')

        await new StagedProvider().processFile(
            file([{ track_uri: 'a', ms_played: 40000 }]),
            'stg_unit'
        )

        expect(registerSpy).toHaveBeenCalledWith(
            'stg_unit.json',
            expect.any(File),
            expect.anything(),
            true
        )
        expect(dropSpy).toHaveBeenCalledWith('stg_unit.json')
    })

    it('throws the provider error and drops the file when the SQL fails', async () => {
        const dropSpy = vi.spyOn(engine.db, 'dropFile')

        await expect(
            new StagedProvider().processFile(
                new File(['{not json'], 'broken.json'),
                'stg_unit'
            )
        ).rejects.toThrow('Not a staged export')
        expect(dropSpy).toHaveBeenCalledWith('stg_unit.json')
    })

    const stagedTables = () =>
        engine.rows(
            `SELECT table_name FROM duckdb_tables() WHERE table_name = 'stg_unit'`
        )

    it('drops the staged table when a step after staging fails', async () => {
        const provider = new (class extends StagedProvider {
            readonly providedColumnsSql = `SELECT error('Columns failed') AS column_name`
        })()

        await expect(
            provider.processFile(
                file([{ track_uri: 'a', ms_played: 40000 }]),
                'stg_unit'
            )
        ).rejects.toThrow('Not a staged export')
        expect(await stagedTables()).toEqual([])
    })

    it('runs the rejection SQL on a file without streams only', async () => {
        const provider = new (class extends StagedProvider {
            readonly noStreamRejectionSql = `SELECT error('Rejected') FROM read_text(\${file}) WHERE content LIKE '%flagged%'`
        })()

        await expect(
            provider.processFile(
                file([{ track_uri: 'flagged', ms_played: 1 }]),
                'stg_unit'
            )
        ).rejects.toMatchObject({
            message: 'Not a staged export',
            cause: expect.objectContaining({
                message: expect.stringContaining('Rejected'),
            }),
        })
        expect(await stagedTables()).toEqual([])
        expect(
            await provider.processFile(
                file([{ track_uri: 'flagged', ms_played: 40000 }]),
                'stg_unit'
            )
        ).toBe(1)
    })

    it('emits stream:parsed with the staged record count', async () => {
        const emitSpy = vi.spyOn(devBus, 'emit').mockImplementation(() => {})

        await new StagedProvider().processFile(
            file([{ track_uri: 'a', ms_played: 40000 }], 'a.json'),
            'stg_unit'
        )

        expect(emitSpy).toHaveBeenCalledWith(
            'stream:parsed',
            expect.objectContaining({
                provider: 'staged',
                fileName: 'a.json',
                recordCount: 1,
            })
        )
    })
})

describe('processFile without a staging SQL file', () => {
    it('stages the valid, long enough records, extra keys included', async () => {
        const provider = new RecordsProvider()

        const records = await stagedRecords(
            provider,
            new File([''], 'test.json')
        )

        expect(provider.transform).toHaveBeenCalledWith([{ foo: 'bar' }])
        expect(records).toEqual([
            expect.objectContaining({
                track_name: 'track',
                extra: 'should be preserved',
            }),
        ])
    })
})
