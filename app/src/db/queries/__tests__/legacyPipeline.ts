/**
 * Frozen copy of the JS ingestion pipeline that the staging SQL replaces
 * (providers' readFile + transform, StreamProvider validate + filter,
 * insertFilesInDatabase's tableFromJSON + insertArrowTable), as it stood at
 * da5ab9d4. It only exists so the parity test can compare the SQL pipeline
 * against the real legacy behaviour, Arrow inference quirks included.
 *
 * Do not "fix" or refactor it: any change makes the parity test meaningless.
 */
import type { AsyncDuckDB, AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'
import { tableFromJSON } from 'apache-arrow'
import { RAW_TABLE } from '../constants'

type Row = Record<string, unknown>
type LegacyRecord = Row & {
    track_uri: string
    track_name: string
    artist_name: string
    album_name: string
    ts: string
    ms_played: number
    platform: string
}
type Engine = { db: AsyncDuckDB; conn: AsyncDuckDBConnection }

async function readWithDuckDB(
    { db, conn }: Engine,
    file: File,
    tmpFileName: string,
    sql: string
): Promise<Row[]> {
    const buffer = await file.arrayBuffer()
    await db.registerFileBuffer(tmpFileName, new Uint8Array(buffer))
    try {
        const result = await conn.query(sql)
        return result.toArray().map((row) => row.toJSON() as Row)
    } finally {
        await db.dropFile(tmpFileName)
    }
}

type LegacyProvider = {
    filePattern: RegExp
    readFile: (engine: Engine, file: File) => Promise<Row[]>
    transform: (rawData: Row[]) => Row[]
}

const spotify: LegacyProvider = {
    filePattern: /^Streaming_History_Audio_\d{4}(-\d{4})?(_\d+)?\.json$/i,
    async readFile(_engine, file) {
        const rawData = JSON.parse(await file.text())
        if (!Array.isArray(rawData)) {
            throw new Error('Expected JSON array of streaming records')
        }
        return rawData
    },
    transform: (rawData) =>
        rawData.map(
            ({
                spotify_track_uri,
                master_metadata_track_name,
                master_metadata_album_artist_name,
                master_metadata_album_album_name,
                ...rest
            }) => ({
                ...rest,
                track_uri: spotify_track_uri,
                track_name: master_metadata_track_name,
                artist_name: master_metadata_album_artist_name,
                album_name: master_metadata_album_album_name,
            })
        ),
}

const deezer: LegacyProvider = {
    filePattern: /^deezer-data_\d+\.xlsx$/i,
    readFile: (engine, file) =>
        readWithDuckDB(
            engine,
            file,
            '_deezer_tmp.xlsx',
            `SELECT * FROM read_xlsx('_deezer_tmp.xlsx', sheet='10_listeningHistory')`
        ),
    transform: (rawData) =>
        rawData.map((raw) => {
            const listeningTime = Number(raw['Listening Time']) || 0
            const msPlayed = listeningTime > 0 ? listeningTime * 1000 : 0
            return {
                track_uri: raw['ISRC'],
                track_name: raw['Song Title'],
                artist_name: raw['Artist'],
                album_name: raw['Album Title'],
                ts: (raw['Date'] as string).replace(' ', 'T') + 'Z',
                ms_played: msPlayed,
                ip_addr: raw['IP Address'],
                platform: raw['Platform Name'],
            }
        }),
}

const appleMusic: LegacyProvider = {
    filePattern: /^Apple Music Play Activity\.csv$/i,
    readFile: (engine, file) =>
        readWithDuckDB(
            engine,
            file,
            '_apple_music_tmp.csv',
            `SELECT * FROM read_csv('_apple_music_tmp.csv', header=true)`
        ),
    transform: (rawData) =>
        rawData
            .filter(
                (r) =>
                    r['Media Type'] === 'AUDIO' &&
                    r['Container Origin Type'] !== 'STREAM_RADIO_STATION'
            )
            .map((r) => {
                const tsRaw = r['Event Start Timestamp']
                const ts =
                    tsRaw instanceof Date
                        ? tsRaw.toISOString()
                        : typeof tsRaw === 'number' || typeof tsRaw === 'bigint'
                          ? new Date(Number(tsRaw)).toISOString()
                          : String(tsRaw ?? '')
                const msDuration = Number(r['Play Duration Milliseconds']) || 0
                return {
                    track_uri: `apple-music:${String(r['Song Name'] ?? '')}`,
                    track_name: String(r['Song Name'] ?? ''),
                    artist_name: 'Unknown Artist',
                    album_name:
                        r['Album Name'] != null
                            ? String(r['Album Name'])
                            : 'Unknown Album',
                    ts,
                    ms_played: Math.max(0, msDuration),
                    platform:
                        r['Device Type'] != null
                            ? String(r['Device Type'])
                            : 'Unknown Device',
                }
            }),
}

const custom: LegacyProvider = {
    filePattern: /^tracksy-custom\.csv$/i,
    readFile: (engine, file) =>
        readWithDuckDB(
            engine,
            file,
            '_custom_tmp.csv',
            `SELECT * FROM read_csv('_custom_tmp.csv', header=true, all_varchar=true)`
        ),
    transform: (rawData) =>
        rawData.flatMap((r) => {
            const ts = r.ts != null ? String(r.ts) : undefined
            const track_uri =
                r.track_uri != null ? String(r.track_uri) : undefined
            if (ts === undefined || track_uri === undefined) return []
            return [
                {
                    ts,
                    track_uri,
                    track_name: String(r.track_name ?? 'Unknown Track'),
                    artist_name: String(r.artist_name ?? 'Unknown Artist'),
                    album_name: String(r.album_name ?? 'Unknown Album'),
                    ms_played: Math.max(0, Number(r.ms_played) || 0),
                    platform: String(r.platform ?? 'Unknown Device'),
                },
            ]
        }),
}

const jellyfin: LegacyProvider = {
    filePattern: /^playback_report\.csv$/i,
    readFile: (engine, file) =>
        readWithDuckDB(
            engine,
            file,
            '_jellyfin_tmp.csv',
            `SELECT * FROM read_csv('_jellyfin_tmp.csv', header=true)`
        ),
    transform: (rawData) =>
        rawData
            .filter((r) => r.ItemType === 'Audio')
            .map((r) => {
                const seconds = Number(r.PlayDuration)
                return {
                    track_uri: `jellyfin:${r.ItemId}`,
                    track_name: r.ItemName,
                    artist_name: '',
                    album_name: '',
                    ts:
                        r.DateCreated instanceof Date
                            ? r.DateCreated.toISOString()
                            : typeof r.DateCreated === 'number' ||
                                typeof r.DateCreated === 'bigint'
                              ? new Date(Number(r.DateCreated)).toISOString()
                              : String(r.DateCreated).replace(' ', 'T') + 'Z',
                    ms_played: seconds > 0 ? seconds * 1000 : 0,
                    platform: r.ClientName,
                }
            }),
}

const LEGACY_PROVIDERS = [spotify, deezer, appleMusic, custom, jellyfin]

function isValidStreamRecord(record: Row): record is LegacyRecord {
    return (
        typeof record.track_uri === 'string' &&
        typeof record.ts === 'string' &&
        typeof record.ms_played === 'number' &&
        typeof record.track_name === 'string' &&
        typeof record.artist_name === 'string' &&
        typeof record.album_name === 'string'
    )
}

/**
 * Legacy insertFilesInDatabase minus progress, logging and precompute:
 * builds music_streams_raw from the files exactly as the JS pipeline did.
 */
export async function legacyBuildRawTable(
    engine: Engine,
    files: File[]
): Promise<void> {
    const allStreamRecords: LegacyRecord[] = []
    for (const file of files) {
        const provider = LEGACY_PROVIDERS.find((p) =>
            p.filePattern.test(file.name)
        )
        if (!provider) continue
        const rawData = await provider.readFile(engine, file)
        const records = provider
            .transform(rawData)
            .filter(isValidStreamRecord)
            .filter((record) => record.ms_played >= 30000)
        allStreamRecords.push(...records)
    }

    if (allStreamRecords.length === 0) {
        throw new Error('No valid stream records found')
    }

    const arrowTableContent = tableFromJSON(allStreamRecords)
    await engine.conn.query(`DROP TABLE IF EXISTS ${RAW_TABLE}`)
    await engine.conn.insertArrowTable(arrowTableContent, {
        name: RAW_TABLE,
        create: true,
    })
}
