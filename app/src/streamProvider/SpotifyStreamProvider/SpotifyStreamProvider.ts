import { StreamProvider } from '../StreamProvider'
import stagingSql from './stg_spotify.sql?raw'
import providedColumnsSql from './stg_spotify_columns.sql?raw'
import noStreamRejectionSql from './stg_spotify_rejections.sql?raw'

/**
 * Spotify streaming history adapter.
 */
export class SpotifyStreamProvider extends StreamProvider {
    name = 'spotify'
    displayName = 'Spotify'
    acceptedFormats = 'ZIP/JSON'
    filePattern = /^Streaming_History_Audio_\d{4}(-\d{4})?(_\d+)?\.json$/i
    fileContentType = 'application/json'
    readonly stagingSql = stagingSql
    readonly providedColumnsSql = providedColumnsSql
    readonly noStreamRejectionSql = noStreamRejectionSql

    protected stagingError(error: unknown): Error {
        return new Error('Expected JSON array of streaming records', {
            cause: error,
        })
    }
}
