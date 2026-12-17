import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppleMusicStreamProvider } from './AppleMusicStreamProvider/AppleMusicStreamProvider'
import { DeezerStreamProvider } from './DeezerStreamProvider/DeezerStreamProvider'
import { JellyFinStreamProvider } from './JellyFinStreamProvider/JellyFinStreamProvider'
import { SpotifyStreamProvider } from './SpotifyStreamProvider/SpotifyStreamProvider'
import type { StreamProvider } from './StreamProvider'
import { getUserMessage } from '../utils/uploadErrorMessages'

const cases = [
    {
        provider: new DeezerStreamProvider(),
        row: {
            ISRC: 'ISRC123',
            'Song Title': 'Song',
            Artist: 'Artist',
            'Album Title': 'Album',
            'Listening Time': 65,
        },
        field: 'Date',
    },
    {
        provider: new AppleMusicStreamProvider(),
        row: {
            'Media Type': 'AUDIO',
            'Song Name': 'Song',
            'Play Duration Milliseconds': 65000,
            'Container Origin Type': 'LIBRARY',
        },
        field: 'Event Start Timestamp',
    },
    {
        provider: new JellyFinStreamProvider(),
        row: {
            ItemType: 'Audio',
            ItemName: 'Song',
            ItemId: '123',
            PlayDuration: 65,
        },
        field: 'DateCreated',
    },
    {
        provider: new SpotifyStreamProvider(),
        row: {
            spotify_track_uri: 'spotify:track:123',
            master_metadata_track_name: 'Song',
            master_metadata_album_artist_name: 'Artist',
            ts: '2024-01-01T00:00:00Z',
            ms_played: 65000,
        },
        field: 'master_metadata_album_album_name',
    },
]

describe('stream export shape validation', () => {
    afterEach(() => vi.restoreAllMocks())

    it.each(cases)(
        '$provider.displayName reports the absent field in the upload error',
        async ({ provider, row, field }) => {
            const streamProvider: StreamProvider<unknown> = provider
            vi.spyOn(streamProvider, 'readFile').mockResolvedValue([row])
            const transform = vi.spyOn(streamProvider, 'transform')
            const file = new File([], 'synthetic fixture')
            const result = await streamProvider
                .processFile(file)
                .catch((error: unknown) => error)

            expect(result).toBeInstanceOf(Error)
            expect(getUserMessage(result)).toContain(
                `${provider.displayName} export is missing required fields: ${field}.`
            )
            expect(transform).not.toHaveBeenCalled()
        }
    )
})
