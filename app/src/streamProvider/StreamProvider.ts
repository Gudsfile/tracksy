import { tableFromJSON } from 'apache-arrow'
import type { StreamRecord } from './types'
import { isValidStreamRecord, isLongEnoughStream } from './validation'
import { devBus } from '../devToolbar/devBus'
import { getDB } from '../db/getDB'
import { DuckDBDataProtocol } from '@duckdb/duckdb-wasm'

/**
 * Placeholder of a staging SQL file, replaced by the registered file name as
 * a string literal (a bare placeholder keeps sqruff's templater happy).
 */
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
     * Staging SQL reading the file `${file}` (a string literal). Providers
     * that do not define it yet go through readFile + transform.
     */
    readonly stagingSql?: string

    /**
     * Optional SQL listing, as `column_name`, the staged columns the file
     * provides. The others (e.g. a key no record of a JSON export has) are
     * dropped from the staged table, so loadRawTable treats them as missing
     * from the file, as the legacy pipeline did, rather than as NULL.
     */
    readonly providedColumnsSql?: string

    /**
     * Optional SQL run on a file that stages no stream, whose rows raise an
     * error (DuckDB `error()`) for a file the legacy pipeline rejected
     * although the staging SQL reads it (e.g. a blank Spotify file).
     */
    readonly noStreamRejectionSql?: string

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
    readFile?(file: File): Promise<TRawData[]>

    /**
     * Transform provider-specific raw data into canonical StreamRecord format
     *
     * @param rawData - Raw data from provider's export file
     * @returns Array of normalized stream records
     */
    transform?(rawData: TRawData[]): StreamRecord[]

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
        const extension = /\.\w+$/.exec(file.name)?.[0] ?? ''
        const fileName = `${table}${extension}`
        await db.registerFileHandle(
            fileName,
            file,
            DuckDBDataProtocol.BROWSER_FILEREADER,
            true
        )
        const bind = (sql: string) =>
            sql.replaceAll(FILE_PLACEHOLDER, `'${fileName}'`)
        try {
            await conn.query(
                `CREATE OR REPLACE TEMP TABLE ${table} AS\n${bind(stagingSql)}`
            )
            const result = await conn.query(
                `SELECT count(*)::INTEGER AS n FROM ${table}`
            )
            const rowCount = result.toArray()[0].toJSON().n as number
            if (rowCount === 0) {
                if (this.noStreamRejectionSql) {
                    await conn.query(bind(this.noStreamRejectionSql))
                }
                // A file without streams adds no column: nothing to drop.
            } else if (this.providedColumnsSql) {
                await this.dropUnprovidedColumns(
                    table,
                    bind(this.providedColumnsSql)
                )
            }
            return rowCount
        } catch (error) {
            await conn.query(`DROP TABLE IF EXISTS ${table}`)
            throw this.stagingError(error)
        } finally {
            await db.dropFile(fileName)
        }
    }

    private async dropUnprovidedColumns(
        table: string,
        providedColumnsSql: string
    ): Promise<void> {
        const { conn } = await getDB()
        const names = async (sql: string) =>
            new Set(
                (await conn.query(sql))
                    .toArray()
                    .map((row) => String(row.toJSON().column_name))
            )
        const provided = await names(providedColumnsSql)
        const staged = await names(
            `SELECT column_name FROM (DESCRIBE ${table})`
        )
        for (const column of staged) {
            if (provided.has(column)) continue
            await conn.query(
                `ALTER TABLE ${table} DROP COLUMN "${column.replaceAll('"', '""')}"`
            )
        }
    }

    private async stageRecords(file: File, table: string): Promise<number> {
        if (!this.readFile || !this.transform) {
            throw new Error(
                `${this.name} defines neither stagingSql nor readFile + transform`
            )
        }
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
