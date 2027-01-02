import { StreamProvider } from '../StreamProvider'
import stagingSql from './stg_custom.sql?raw'

export class CustomStreamProvider extends StreamProvider {
    readonly name = 'custom'
    readonly displayName = 'Custom'
    readonly acceptedFormats = 'CSV'
    readonly filePattern = /^tracksy-custom\.csv$/i
    readonly fileContentType = 'text/csv'
    readonly stagingSql = stagingSql

    protected stagingError(error: unknown): Error {
        return new Error(
            'Failed to parse custom CSV. Check that the file has all required columns: ts, track_name, artist_name, album_name, ms_played, track_uri, platform.',
            { cause: error }
        )
    }
}
