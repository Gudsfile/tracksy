import { afterAll, beforeAll, beforeEach, expect, vi } from 'vitest'
import * as getDB from '../../db/getDB'
import {
    createTestDuckDB,
    type TestDuckDB,
} from '../../db/__tests__/wasmDuckDB'
import type { StreamProvider } from '../StreamProvider'

const STAGED_TABLE = 'stg_test'

/**
 * Registers hooks running providers' staging SQL on DuckDB WASM. Call it in a
 * describe block of a test file run in the node environment (File API).
 */
export function useStagingDB({ excel = false } = {}) {
    let engine: TestDuckDB

    beforeAll(async () => {
        engine = await createTestDuckDB()
        if (excel) await engine.conn.query('INSTALL excel; LOAD excel;')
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

    return {
        /** Stages the file and returns the staged rows, as Arrow JSON. */
        async stage(provider: StreamProvider, file: File) {
            const count = await provider.processFile(file, STAGED_TABLE)
            const rows = await engine.rows(`SELECT * FROM ${STAGED_TABLE}`)
            expect(rows).toHaveLength(count)
            return rows
        },
        /** A file holding the result of `sql`, written by COPY ... TO. */
        file: (sql: string, name: string, options: string) =>
            new File(
                [new Uint8Array(engine.copyTo(sql, `_${name}`, options))],
                name
            ),
        /** Name and type of the columns of the last staged file. */
        columns: () =>
            engine.rows(
                `SELECT column_name, column_type FROM (DESCRIBE ${STAGED_TABLE})`
            ),
    }
}
