import { getDB } from '../getDB'
import { RAW_TABLE } from './constants'
import { detectProvider } from '../../streamProvider'
import { precomputeDerivedTables } from '../precompute'
import { dispatchDataLoaded } from '../dataSignal'
import { devBus } from '../../devToolbar/devBus'
import { loadRawTable } from './loadRawTable'

type OnProgress = (stage: string, percent: number) => void

export async function insertFilesInDatabase(
    files: FileList,
    onProgress?: OnProgress
) {
    if (files.length < 1) {
        console.error('No file to process')
        throw new Error('No file to process')
    }

    const parsableFiles = Array.from(files).flatMap((file) => {
        const provider = detectProvider(file)
        if (!provider) {
            console.warn(
                `File ${file.name} does not match any known provider. Skipping.`
            )
            return []
        }
        return [{ file, provider }]
    })
    devBus.emit('stream:import-started', { fileCount: parsableFiles.length })

    const { conn } = await getDB()
    const recordCount = await loadRawTable(
        conn,
        parsableFiles,
        (index, { file, provider }) => {
            console.debug(`File ${file.name} is being processed.`)
            onProgress?.(
                'Parsing records…',
                Math.round((index / parsableFiles.length) * 50)
            )
            console.debug(
                `File ${file.name} detected as ${provider.displayName} format.`
            )
        }
    )
    onProgress?.('Parsing records…', 50)

    if (recordCount === 0) {
        console.error('No valid stream records found')
        throw new Error('No valid stream records found')
    }
    console.debug(`Table ${RAW_TABLE} created with ${recordCount} records.`)
    onProgress?.('Loading into database…', 70)

    await precomputeDerivedTables(conn, undefined, (_stage, pct) =>
        onProgress?.('Computing statistics…', 70 + Math.round(pct * 0.3))
    )
    dispatchDataLoaded()
}
