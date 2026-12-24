import { tableFromJSON } from 'apache-arrow'
import type { StreamRecord } from './types'
import { isValidStreamRecord, isLongEnoughStream } from './validation'
import { devBus } from '../devToolbar/devBus'
import { getDB } from '../db/getDB'
import { DuckDBDataProtocol } from '@duckdb/duckdb-wasm'

/** Placeholder of a staging SQL file, replaced by the registered file name. */
const FILE_PLACEHOLDER = '${file}'

/**
 * Abstract base class for stream provider adapters.
 *
 * A provider reads its export file directly in DuckDB through a staging SQL
 * file (`stg_<provider>.sql`, next to the provider) that selects the file's
 * valid streams in the canonical StreamRecord columns, plus any extra column
 * the provider keeps (e.g. Spotify's reason_end, used by SkipRate).
 *
 * @typeParam TRawData - The raw data type from the provider's export file
 */
export abstract class StreamProvider<TRawData = unknown> {
    abstract readonly name: string

    abstract readonly filePattern: RegExp

    abstract readonly displayName: string

    abstract readonly acceptedFormats: string

    abstract readonly fileContentType: string

    readonly experimental: boolean = false

    /**
     * Staging SQL reading the file registered as `${file}`. Providers that do
     * not define it yet go through readFile + transform.
     */
    readonly stagingSql?: string

    /**
     * Validate if a file belongs to this provider
     *
     * @param file - File to validate
     * @returns true if file matches this provider's format
     */
    validateFile(file: File): boolean {
        return this.filePattern.test(file.name)
    }

    /**
     * Read and parse file content into raw data
     *
     * @param file - File to read
     * @returns Promise resolving to raw data array
     */
    abstract readFile(file: File): Promise<TRawData[]>

    /**
     * Transform provider-specific raw data into canonical StreamRecord format
     *
     * @param rawData - Raw data from provider's export file
     * @returns Array of normalized stream records
     */
    abstract transform(rawData: TRawData[]): StreamRecord[]

    /**
     * Error thrown when the staging SQL cannot read the file. Providers
     * override it to explain what their export should look like.
     */
    protected stagingError(error: unknown): unknown {
        return error
    }

    /**
     * Process a file through the complete data pipeline: stage its valid
     * streams into a new `table`.
     *
     * @param file - File to process
     * @param table - Name of the table to create with the file's streams
     * @returns Promise resolving to the number of staged streams
     */
    async processFile(file: File, table: string): Promise<number> {
        const start = performance.now()
        const recordCount = this.stagingSql
            ? await this.stage(this.stagingSql, file, table)
            : await this.stageRecords(file, table)
        devBus.emit('stream:parsed', {
            provider: this.name,
            fileName: file.name,
            recordCount,
            durationMs: performance.now() - start,
        })
        return recordCount
    }

    private async stage(
        stagingSql: string,
        file: File,
        table: string
    ): Promise<number> {
        const { db, conn } = await getDB()
        // A generated name keeps the user's file name out of the SQL text.
        const fileName = `${table}${file.name.slice(file.name.lastIndexOf('.'))}`
        await db.registerFileHandle(
            fileName,
            file,
            DuckDBDataProtocol.BROWSER_FILEREADER,
            true
        )
        try {
            await conn.query(
                `CREATE OR REPLACE TEMP TABLE ${table} AS\n${stagingSql.replaceAll(FILE_PLACEHOLDER, fileName)}`
            )
        } catch (error) {
            throw this.stagingError(error)
        } finally {
            await db.dropFile(fileName)
        }
        const result = await conn.query(
            `SELECT count(*)::INTEGER AS n FROM ${table}`
        )
        return result.toArray()[0].toJSON().n as number
    }

    private async stageRecords(file: File, table: string): Promise<number> {
        const rawData = await this.readFile(file)
        const records = this.transform(rawData)
            .filter(isValidStreamRecord)
            .filter(isLongEnoughStream)
        if (records.length > 0) {
            const { conn } = await getDB()
            await conn.query(`DROP TABLE IF EXISTS ${table}`)
            await conn.insertArrowTable(tableFromJSON(records), {
                name: table,
                create: true,
            })
        }
        return records.length
    }
}
