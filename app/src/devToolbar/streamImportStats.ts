import type { DevBusEventMap } from './devBus'

type ParsedFile = DevBusEventMap['stream:parsed']

/** Stats of one import, aggregated over the files it parsed. */
export type StreamImportStats = {
    // null when files were parsed without stream:import-started before them
    readonly expectedFileCount: number | null
    readonly files: readonly ParsedFile[]
    readonly providers: readonly string[]
    readonly recordCount: number
    readonly durationMs: number
}

export function startStreamImport(
    expectedFileCount: number | null = null
): StreamImportStats {
    return {
        expectedFileCount,
        files: [],
        providers: [],
        recordCount: 0,
        durationMs: 0,
    }
}

/** "parsed / expected" files, or just "parsed" when the import was not announced. */
export function formatFileCount(stats: StreamImportStats): string {
    return stats.expectedFileCount === null
        ? `${stats.files.length}`
        : `${stats.files.length} / ${stats.expectedFileCount}`
}

export function addParsedFile(
    stats: StreamImportStats,
    file: ParsedFile
): StreamImportStats {
    return {
        expectedFileCount: stats.expectedFileCount,
        files: [...stats.files, file],
        providers: stats.providers.includes(file.provider)
            ? stats.providers
            : [...stats.providers, file.provider],
        recordCount: stats.recordCount + file.recordCount,
        durationMs: stats.durationMs + file.durationMs,
    }
}
