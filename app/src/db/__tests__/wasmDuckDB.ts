import { createRequire } from 'node:module'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
    createDuckDB,
    NODE_RUNTIME,
    VoidLogger,
} from '@duckdb/duckdb-wasm/blocking'
import type { AsyncDuckDB, AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'
import { tableToIPC, type Table } from 'apache-arrow'

const require = createRequire(import.meta.url)

/**
 * The browser engine, DuckDB WASM, run in-process through its Node blocking
 * bundle: same DuckDB version and Arrow interop as production, which
 * @duckdb/node-api cannot offer.
 */
export type TestDuckDB = {
    db: AsyncDuckDB
    conn: AsyncDuckDBConnection
    rows: (sql: string) => Promise<Record<string, unknown>[]>
    /** Writes the query result with COPY ... TO and returns the bytes. */
    copyTo: (sql: string, name: string, options: string) => Uint8Array
    close: () => void
}

export async function createTestDuckDB(): Promise<TestDuckDB> {
    const dist = path.dirname(
        require.resolve('@duckdb/duckdb-wasm/dist/duckdb-node-blocking.cjs')
    )
    const bindings = await createDuckDB(
        {
            mvp: {
                mainModule: path.join(dist, 'duckdb-mvp.wasm'),
                mainWorker: path.join(dist, 'duckdb-node-mvp.worker.cjs'),
            },
            eh: {
                mainModule: path.join(dist, 'duckdb-eh.wasm'),
                mainWorker: path.join(dist, 'duckdb-node-eh.worker.cjs'),
            },
        },
        new VoidLogger(),
        NODE_RUNTIME
    )
    await bindings.instantiate(() => {})
    const connection = bindings.connect()

    const conn = {
        query: async (sql: string) => connection.query(sql),
        insertArrowTable: async (
            table: Table,
            options: { name: string; create?: boolean }
            // What AsyncDuckDBConnection.insertArrowTable does. Serialising
            // with the app's own apache-arrow avoids handing an ESM Table to
            // the CJS copy bundled with the blocking build.
        ) =>
            connection.insertArrowFromIPCStream(
                tableToIPC(table, 'stream'),
                options
            ),
    }
    const db = {
        registerFileBuffer: async (name: string, buffer: Uint8Array) =>
            bindings.registerFileBuffer(name, buffer),
        registerFileHandle: async (name: string, file: File) =>
            bindings.registerFileBuffer(
                name,
                new Uint8Array(await file.arrayBuffer())
            ),
        dropFile: async (name: string) => bindings.dropFile(name),
    }

    return {
        db: db as unknown as AsyncDuckDB,
        conn: conn as unknown as AsyncDuckDBConnection,
        rows: async (sql) =>
            connection
                .query(sql)
                .toArray()
                .map((row) => row.toJSON()),
        copyTo: (sql, name, options) => {
            // The Node runtime writes to the real file system.
            const dir = mkdtempSync(path.join(tmpdir(), 'tracksy-'))
            const target = path.join(dir, name)
            try {
                connection.query(`COPY (${sql}) TO '${target}' (${options})`)
                return new Uint8Array(readFileSync(target))
            } finally {
                rmSync(dir, { recursive: true, force: true })
            }
        },
        close: () => {
            connection.close()
            bindings.reset()
        },
    }
}
