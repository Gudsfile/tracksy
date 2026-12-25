import { StreamProvider } from '../StreamProvider'
import stagingSql from './stg_deezer.sql?raw'
import providedColumnsSql from './stg_deezer_columns.sql?raw'

const SHEET_NAME = '10_listeningHistory'

export class DeezerStreamProvider extends StreamProvider {
    name = 'deezer'
    displayName = 'Deezer'
    acceptedFormats = 'XLSX'
    filePattern = /^deezer-data_\d+\.xlsx$/i
    fileContentType =
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    readonly stagingSql = stagingSql
    readonly providedColumnsSql = providedColumnsSql

    protected stagingError(error: unknown): Error {
        return new Error(
            `Failed to read Deezer export: sheet "${SHEET_NAME}" not found. ` +
                `Make sure the file is a valid Deezer listening history export.`,
            { cause: error }
        )
    }
}
