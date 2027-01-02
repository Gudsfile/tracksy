import type { AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'
import type { StreamProvider } from '../../streamProvider/StreamProvider'
import { RAW_TABLE } from './constants'

export type ParsableFile = { file: File; provider: StreamProvider }

type StagedFile = { table: string; rowCount: number }

type RawColumn = {
    name: string
    type: string
    /** (file index, first row with a value, position in the file's columns) */
    firstValue: [number, number, number]
}

const STAGED_TABLE_PREFIX = 'stg_file_'

/**
 * Value a column gets in the rows of a file that does not have it at all.
 * It reproduces the legacy pipeline, whose Arrow builder (tableFromJSON) wrote
 * a key missing from a JS record as the type's zero value, not as null.
 */
const ABSENT_COLUMN_VALUE: Record<string, string> = {
    VARCHAR: `''`,
    BOOLEAN: 'false',
    DOUBLE: `'NaN'::DOUBLE`,
}

const quote = (identifier: string) => `"${identifier.replaceAll('"', '""')}"`

async function rows(
    conn: AsyncDuckDBConnection,
    sql: string
): Promise<Record<string, unknown>[]> {
    const result = await conn.query(sql)
    return result.toArray().map((row) => row.toJSON())
}

/**
 * Columns of music_streams_raw, as the legacy tableFromJSON inference derived
 * them from the concatenated records of every file:
 * - a column is kept only if at least one stream has a value for it, so a
 *   provider-specific column (e.g. Spotify's reason_end) never shows up for
 *   another provider's data,
 * - columns come in the order their first value appears, stream by stream,
 * - a column takes its type where its first value appears.
 *
 * Accepted gaps with the legacy pipeline, both limited to Spotify, whose
 * staging SQL reads a fixed list of known keys:
 * - inside a file, a record missing a key the file's other records have now
 *   gets NULL, where the legacy pipeline wrote ''/false/NaN,
 * - keys outside that list are dropped, and the order of the columns within a
 *   record follows that list rather than the file's key order.
 */
async function rawColumns(
    conn: AsyncDuckDBConnection,
    staged: StagedFile[]
): Promise<RawColumn[]> {
    const columns = new Map<string, RawColumn>()
    for (const [fileIndex, { table }] of staged.entries()) {
        const described = await rows(
            conn,
            `SELECT column_name, column_type FROM (DESCRIBE ${table})`
        )
        const [firstRows] = await rows(
            conn,
            `SELECT ${described
                .map(
                    ({ column_name }, i) =>
                        `min(rowid) FILTER (WHERE ${quote(String(column_name))} IS NOT NULL)::DOUBLE AS c${i}`
                )
                .join(', ')} FROM ${table}`
        )
        for (const [position, column] of described.entries()) {
            const firstRow = firstRows[`c${position}`]
            if (firstRow == null) continue
            const name = String(column.column_name)
            const candidate: RawColumn = {
                name,
                type: String(column.column_type),
                firstValue: [fileIndex, Number(firstRow), position],
            }
            const known = columns.get(name)
            if (!known || compare(candidate.firstValue, known.firstValue) < 0) {
                columns.set(name, candidate)
            }
        }
    }
    return [...columns.values()].sort((a, b) =>
        compare(a.firstValue, b.firstValue)
    )
}

function compare(a: number[], b: number[]): number {
    for (const [i, value] of a.entries()) {
        if (value !== b[i]) return value - b[i]
    }
    return 0
}

/**
 * Stage every file through its provider, then rebuild music_streams_raw from
 * the staged streams, file after file.
 *
 * music_streams_raw is left untouched when no file holds a valid stream or
 * when any step fails: it is replaced in a single transaction.
 *
 * Accepted gaps of the staging SQL files with the legacy pipeline, besides
 * the column ones above (provider tests pin the deterministic ones):
 * - Spotify: a column keeps its type when its first value has another JSON
 *   type (the legacy inference then made, e.g., a flag column VARCHAR); an
 *   object or array is written as JSON in a text column, where JS wrote
 *   String(value), and read as NaN in offline_timestamp or a flag, where JS
 *   used Number(value) ([] gave 0, [5] gave 5); a text number there is
 *   parsed as a DuckDB double rather than with JS Number(). An element that
 *   is not an object (a number, string or array) or a record with a
 *   duplicate key fails the import, where the legacy pipeline dropped the
 *   element or kept the key's last value.
 * - Deezer: a dropped row (shorter than 30 s, or without text track columns)
 *   without a text Date may no longer fail the import.
 * - JellyFin: without an ItemId or DateCreated column, track_uri is
 *   'jellyfin:null' and ts 'nullZ', where the legacy transform wrote
 *   'jellyfin:undefined' and 'undefinedZ'.
 * - Text durations are parsed as DuckDB doubles rather than with JS Number()
 *   (Deezer, Apple Music, JellyFin, custom): 'inf' and '1_000' now parse,
 *   hexadecimal ('0x10'), binary and octal numbers no longer do.
 * - Deezer, Apple Music, JellyFin, custom: union all by name matches column
 *   names case-insensitively, so a header in another case (e.g. TS,TRACK_URI)
 *   is read, where the legacy pipeline ignored it.
 * - Apple Music, JellyFin: a text column read_csv types as DOUBLE (e.g. a
 *   Song Name or ItemId of numbers) renders 1 as '1.0', not '1'.
 *
 * @returns the number of streams loaded into music_streams_raw
 */
export async function loadRawTable(
    conn: AsyncDuckDBConnection,
    files: ParsableFile[],
    onFileStart?: (index: number, file: ParsableFile) => void
): Promise<number> {
    const staged: StagedFile[] = []
    try {
        for (const [index, parsable] of files.entries()) {
            onFileStart?.(index, parsable)
            const table = `${STAGED_TABLE_PREFIX}${index}`
            const rowCount = await parsable.provider.processFile(
                parsable.file,
                table
            )
            staged.push({ table, rowCount })
        }

        const withStreams = staged.filter(({ rowCount }) => rowCount > 0)
        const rowCount = withStreams.reduce((sum, f) => sum + f.rowCount, 0)
        if (rowCount === 0) return 0

        const columns = await rawColumns(conn, withStreams)
        const inserts: string[] = []
        for (const { table } of withStreams) {
            const present = new Set(
                (
                    await rows(
                        conn,
                        `SELECT column_name FROM (DESCRIBE ${table})`
                    )
                ).map(({ column_name }) => String(column_name))
            )
            const select = columns.map(({ name, type }) =>
                present.has(name)
                    ? `${quote(name)}::${type}`
                    : `${ABSENT_COLUMN_VALUE[type] ?? 'NULL'}::${type}`
            )
            inserts.push(
                `INSERT INTO ${RAW_TABLE} SELECT ${select.join(', ')} FROM ${table}`
            )
        }
        // One transaction: a failure keeps the previous music_streams_raw.
        // It runs on the app's shared connection, as the legacy DROP +
        // insertArrowTable did: concurrent imports are not supported.
        await conn.query('BEGIN TRANSACTION')
        try {
            await conn.query(`DROP TABLE IF EXISTS ${RAW_TABLE}`)
            await conn.query(
                `CREATE TABLE ${RAW_TABLE} (${columns
                    .map(({ name, type }) => `${quote(name)} ${type}`)
                    .join(', ')})`
            )
            for (const insert of inserts) await conn.query(insert)
            await conn.query('COMMIT')
        } catch (error) {
            // A failed rollback must not hide the error that caused it.
            await conn.query('ROLLBACK').catch((rollbackError: unknown) => {
                console.error('Rollback failed:', rollbackError)
            })
            throw error
        }
        return rowCount
    } finally {
        for (const { table } of staged) {
            await conn.query(`DROP TABLE IF EXISTS ${table}`)
        }
    }
}
