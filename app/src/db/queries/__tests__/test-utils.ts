import { vi } from 'vitest'

import * as db from '../../getDB'
import * as loadRaw from '../loadRawTable'
import { AsyncDuckDB, AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'

import { StreamProvider } from '../../../streamProvider/StreamProvider'

export function mockDB() {
    const connectionMock = {
        query: vi.fn().mockResolvedValue({}),
    } as unknown as AsyncDuckDBConnection

    vi.spyOn(db, 'getDB').mockResolvedValue({
        conn: connectionMock,
        db: {} as unknown as AsyncDuckDB,
    })

    return connectionMock
}

/**
 * Stub loadRawTable: it reports each file as it would, then resolves to
 * `recordCount` loaded streams.
 */
export function mockLoadRawTable(recordCount: number) {
    return vi
        .spyOn(loadRaw, 'loadRawTable')
        .mockImplementation(async (_conn, files, onFileStart) => {
            files.forEach((file, index) => onFileStart?.(index, file))
            return recordCount
        })
}

export function testProvider(): StreamProvider {
    return new (class extends StreamProvider {
        readonly name = 'test'
        readonly displayName = 'Test Provider'
        readonly acceptedFormats = 'TestFormat'
        readonly filePattern = /test\.json$/
        readonly fileContentType = 'application/json'
        readonly stagingSql = `SELECT * FROM read_json('\${file}')`

        readFile = vi.fn(async () => [])
        transform = vi.fn(() => [])
    })()
}
