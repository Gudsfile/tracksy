import { StreamProvider } from '../StreamProvider'
import stagingSql from './stg_jellyfin.sql?raw'
import providedColumnsSql from './stg_jellyfin_columns.sql?raw'

export class JellyFinStreamProvider extends StreamProvider {
    readonly name = 'jellyfin'
    readonly displayName = 'JellyFin'
    readonly acceptedFormats = 'CSV'
    readonly filePattern = /^playback_report\.csv$/i
    readonly fileContentType = 'text/csv'
    readonly experimental = true
    readonly stagingSql = stagingSql
    readonly providedColumnsSql = providedColumnsSql
}
