import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppleMusicStreamProvider } from './AppleMusicStreamProvider/AppleMusicStreamProvider'
import { CustomStreamProvider } from './CustomStreamProvider/CustomStreamProvider'
import { InvalidExportError } from './InvalidExportError'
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
            'IP Address': null,
            'Platform Name': null,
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
            'Album Name': null,
            'Device Type': null,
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
            ClientName: null,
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

            expect(result).toBeInstanceOf(InvalidExportError)
            expect(getUserMessage(result)).toContain(
                `${provider.displayName} export "synthetic fixture" is missing required fields: ${field}.`
            )
            expect(transform).not.toHaveBeenCalled()
        }
    )

    it.each([null, 1])('rejects a non-record Spotify row (%s)', async (row) => {
        const provider = new SpotifyStreamProvider()
        const transform = vi.spyOn(provider, 'transform')
        const file = new File(
            [JSON.stringify([row])],
            'Streaming_History_Audio_2024_1.json'
        )
        const result = await provider
            .processFile(file)
            .catch((error: unknown) => error)

        expect(result).toBeInstanceOf(InvalidExportError)
        expect(getUserMessage(result)).toContain(
            'Spotify export "Streaming_History_Audio_2024_1.json" contains a row that is not a record.'
        )
        expect(transform).not.toHaveBeenCalled()
    })

    it.each([
        {
            provider: new AppleMusicStreamProvider(),
            fields: ['Album Name', 'Device Type'],
        },
        { provider: new JellyFinStreamProvider(), fields: ['ClientName'] },
        {
            provider: new DeezerStreamProvider(),
            fields: ['IP Address', 'Platform Name'],
        },
    ])(
        'requires $provider.displayName fallback columns but allows null',
        async ({ provider, fields }) => {
            const basis = cases.find(
                (test) => test.provider.name === provider.name
            )
            if (!basis) throw new Error('Provider fixture missing')
            const row = { ...basis.row, [basis.field]: null }
            const missing = Object.fromEntries(
                Object.entries(row).filter(([key]) => !fields.includes(key))
            )
            const typed: StreamProvider<unknown> = provider
            const transform = vi.spyOn(typed, 'transform').mockReturnValue([])
            vi.spyOn(typed, 'readFile')
                .mockResolvedValueOnce([missing])
                .mockResolvedValueOnce([row])
            const file = new File([], 'fallback-columns.csv')
            const result = await typed
                .processFile(file)
                .catch((error: unknown) => error)
            expect(result).toBeInstanceOf(InvalidExportError)
            expect(getUserMessage(result)).toContain(
                `is missing required fields: ${fields.join(', ')}.`
            )
            expect(transform).not.toHaveBeenCalled()

            await expect(typed.processFile(file)).resolves.toEqual([])
            expect(transform).toHaveBeenCalledWith([row])
        }
    )

    it('keeps Custom imports lenient when optional columns are absent', async () => {
        const provider = new CustomStreamProvider()
        const typed: StreamProvider<unknown> = provider
        vi.spyOn(typed, 'readFile').mockResolvedValue([
            {
                ts: '2024-01-01T00:00:00Z',
                track_uri: 'custom:1',
                ms_played: '65000',
            },
        ])
        await expect(
            provider.processFile(new File([], 'tracksy-custom.csv'))
        ).resolves.toEqual([
            expect.objectContaining({
                track_uri: 'custom:1',
                track_name: 'Unknown Track',
                platform: 'Unknown Device',
            }),
        ])
    })
})
