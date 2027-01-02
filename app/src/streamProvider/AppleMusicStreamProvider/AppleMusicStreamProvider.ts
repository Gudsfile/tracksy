import { StreamProvider } from '../StreamProvider'
import stagingSql from './stg_apple_music.sql?raw'

export class AppleMusicStreamProvider extends StreamProvider {
    readonly name = 'apple-music'
    readonly displayName = 'Apple Music'
    readonly acceptedFormats = 'ZIP/CSV'
    readonly filePattern = /^Apple Music Play Activity\.csv$/i
    readonly fileContentType = 'text/csv'
    readonly experimental = true
    readonly stagingSql = stagingSql
}
