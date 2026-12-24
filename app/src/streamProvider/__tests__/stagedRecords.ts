import { expect, vi, type Mock } from 'vitest'
import type { Table } from 'apache-arrow'
import type { AsyncDuckDB, AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'
import * as getDB from '../../db/getDB'
import type { StreamProvider } from '../StreamProvider'

/**
 * Runs provider.processFile and returns the records it staged through
 * `insertArrowTable` (the test's own mock, or one spied in here).
 */
export async function stagedRecords(
    provider: StreamProvider,
    file: File,
    insertArrowTable?: Mock
): Promise<Record<string, unknown>[]> {
    let insert = insertArrowTable
    if (!insert) {
        insert = vi.fn()
        vi.spyOn(getDB, 'getDB').mockResolvedValue({
            db: {} as AsyncDuckDB,
            conn: {
                query: vi.fn(),
                insertArrowTable: insert,
            } as unknown as AsyncDuckDBConnection,
        })
    }
    const count = await provider.processFile(file, 'stg_test')
    const records = insert.mock.calls.flatMap(([table]) =>
        (table as Table).toArray().map((row) => row.toJSON())
    )
    expect(records).toHaveLength(count)
    return records
}
