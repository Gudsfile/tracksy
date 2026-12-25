// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { useStagingDB } from '../__tests__/stagingDB'
import { SpotifyStreamProvider } from './SpotifyStreamProvider'

/**
 * We use this mock function due to JSDOM not supporting full File API : https://developer.mozilla.org/en-US/docs/Web/API/Blob/text
 * missing File.text method
 * https://github.com/jsdom/jsdom/blob/04541b377d9949d6ab56866760b7883a23db0577/lib/jsdom/living/file-api/Blob-impl.js#L11
 */
function mockFile(content: string, name: string, options: { type: string }) {
    return {
        name,
        text: async () => content,
        type: options.type,
        size: content.length,
    } as unknown as File
}

describe('SpotifyStreamProvider', () => {
    const provider = new SpotifyStreamProvider()

    it('should return correct metadata', () => {
        expect(provider.name).toBe('spotify')
        expect(provider.displayName).toBe('Spotify')
        expect(provider.fileContentType).toBe('application/json')
        expect(provider.filePattern).toBeInstanceOf(RegExp)
        expect(provider.acceptedFormats).toBe('ZIP/JSON')
    })

    describe('validateFile', () => {
        it.each([
            'Streaming_History_Audio_2024.json',
            'Streaming_History_Audio_2024_1.json',
            'Streaming_History_Audio_2024-2025.json',
            'Streaming_History_Audio_2024-2025_10.json',
        ])(
            'should return true for %s as it matches Spotify filename pattern',
            (filename) => {
                const file = mockFile('[]', filename, {
                    type: 'application/json',
                })
                expect(provider.validateFile(file)).toBe(true)
            }
        )

        it.each([
            'Streaming_2024-2025_1000.json',
            'History_Audio_2024-2025_1000.json',
            'spotify_data.json',
            'music_history.json',
        ])(
            'should return false for %s as it does not match Spotify filename pattern',
            (filename) => {
                const file = mockFile('[]', filename, {
                    type: 'application/json',
                })
                expect(provider.validateFile(file)).toBe(false)
            }
        )
    })

    describe('staging', () => {
        const { stage, columns } = useStagingDB()

        const STREAM = {
            ts: '2024-01-01T12:00:00Z',
            platform: 'android',
            ms_played: 180000,
            conn_country: 'FR',
            ip_addr: '192.0.2.1',
            master_metadata_track_name: 'Song',
            master_metadata_album_artist_name: 'Artist',
            master_metadata_album_album_name: 'Album',
            spotify_track_uri: 'spotify:track:123',
            episode_name: null,
            episode_show_name: null,
            spotify_episode_uri: null,
            audiobook_title: null,
            audiobook_uri: null,
            audiobook_chapter_uri: null,
            audiobook_chapter_title: null,
            reason_start: 'clickrow',
            reason_end: 'trackdone',
            shuffle: true,
            skipped: false,
            offline: false,
            offline_timestamp: 1704110400,
            incognito_mode: false,
        }

        const history = (records: unknown) =>
            new File(
                [JSON.stringify(records)],
                'Streaming_History_Audio_2024.json'
            )

        it('renames the track columns and keeps the Spotify ones', async () => {
            const [row] = await stage(provider, history([STREAM]))

            expect(row).toEqual({
                ts: '2024-01-01T12:00:00Z',
                platform: 'android',
                ms_played: 180000,
                conn_country: 'FR',
                ip_addr: '192.0.2.1',
                episode_name: null,
                episode_show_name: null,
                spotify_episode_uri: null,
                audiobook_title: null,
                audiobook_uri: null,
                audiobook_chapter_uri: null,
                audiobook_chapter_title: null,
                reason_start: 'clickrow',
                reason_end: 'trackdone',
                shuffle: true,
                skipped: false,
                offline: false,
                offline_timestamp: 1704110400,
                incognito_mode: false,
                track_uri: 'spotify:track:123',
                track_name: 'Song',
                artist_name: 'Artist',
                album_name: 'Album',
            })
        })

        it('types JSON numbers as DOUBLE, like the legacy pipeline', async () => {
            await stage(provider, history([STREAM]))

            expect(await columns()).toEqual(
                expect.arrayContaining([
                    { column_name: 'ms_played', column_type: 'DOUBLE' },
                    { column_name: 'offline_timestamp', column_type: 'DOUBLE' },
                    { column_name: 'skipped', column_type: 'BOOLEAN' },
                    { column_name: 'track_uri', column_type: 'VARCHAR' },
                ])
            )
        })

        it('keeps the keys of pre-2023 exports', async () => {
            const { ip_addr, ...rest } = STREAM
            const [row] = await stage(
                provider,
                history([
                    {
                        ...rest,
                        username: 'listener',
                        ip_addr_decrypted: ip_addr,
                        user_agent_decrypted: 'unknown',
                    },
                ])
            )

            expect(row).toMatchObject({
                username: 'listener',
                ip_addr_decrypted: '192.0.2.1',
                user_agent_decrypted: 'unknown',
            })
            expect(row).not.toHaveProperty('ip_addr')
        })

        it.each([
            ['without a track URI (podcast)', { spotify_track_uri: null }],
            ['without a track name', { master_metadata_track_name: null }],
            [
                'without an artist name',
                { master_metadata_album_artist_name: null },
            ],
            [
                'without an album name',
                { master_metadata_album_album_name: null },
            ],
            ['without a timestamp', { ts: null }],
            ['without a duration', { ms_played: null }],
            ['shorter than 30 seconds', { ms_played: 29999 }],
        ])('drops streams %s', async (_case, override) => {
            const rows = await stage(
                provider,
                history([{ ...STREAM, ...override }])
            )
            expect(rows).toEqual([])
        })

        it('keeps streams of exactly 30 seconds', async () => {
            const rows = await stage(
                provider,
                history([{ ...STREAM, ms_played: 30000 }])
            )
            expect(rows).toHaveLength(1)
        })

        it('drops keys outside the known Spotify ones', async () => {
            await stage(provider, history([{ ...STREAM, unknown_key: 'x' }]))

            expect(await columns()).not.toContainEqual(
                expect.objectContaining({ column_name: 'unknown_key' })
            )
        })

        it('leaves out the columns of keys no record of the file has', async () => {
            await stage(provider, history([STREAM]))

            const names = (await columns()).map(({ column_name }) =>
                String(column_name)
            )
            expect(
                names.filter((name) =>
                    [
                        'username',
                        'ip_addr_decrypted',
                        'user_agent_decrypted',
                    ].includes(name)
                )
            ).toEqual([])
        })

        it('reads a key missing from some records only as NULL', async () => {
            const withoutReasonEnd: Record<string, unknown> = { ...STREAM }
            delete withoutReasonEnd.reason_end
            const rows = await stage(
                provider,
                history([STREAM, withoutReasonEnd])
            )

            expect(rows.map((row) => row.reason_end)).toEqual([
                'trackdone',
                null,
            ])
        })

        it('rejects a file that is not a JSON array', async () => {
            await expect(
                stage(provider, history({ not: 'an array' }))
            ).rejects.toThrow('Expected JSON array of streaming records')
        })

        it.each([
            ['an empty file', ''],
            ['a blank file', ' \n\t\r '],
            ['a null record', '[null]'],
            ['a null record among others', JSON.stringify([STREAM, null])],
        ])('rejects %s, as the legacy pipeline did', async (_case, content) => {
            await expect(
                stage(
                    provider,
                    new File([content], 'Streaming_History_Audio_2024.json')
                )
            ).rejects.toThrow('Expected JSON array of streaming records')
        })

        it.each([
            ['a number element', JSON.stringify([STREAM, 1])],
            ['a string element', JSON.stringify([STREAM, 'x'])],
            ['an array element', JSON.stringify([STREAM, []])],
            [
                'a duplicate key',
                JSON.stringify([STREAM]).replace('{', '{"ts":"2024-01-01",'),
            ],
        ])('rejects %s (accepted gap)', async (_case, content) => {
            // The legacy pipeline dropped the element or kept the last value.
            await expect(
                stage(
                    provider,
                    new File([content], 'Streaming_History_Audio_2024.json')
                )
            ).rejects.toThrow('Expected JSON array of streaming records')
        })

        it('accepts an empty array', async () => {
            expect(await stage(provider, history([]))).toEqual([])
        })

        it.each([
            ['a text ms_played', { ms_played: '40000' }],
            ['a numeric ts', { ts: 1704110400 }],
            ['a numeric track URI', { spotify_track_uri: 5 }],
            ['a boolean track name', { master_metadata_track_name: true }],
            [
                'an object artist name',
                { master_metadata_album_artist_name: {} },
            ],
            ['an array album name', { master_metadata_album_album_name: [] }],
        ])(
            'drops streams with %s, as the legacy validation did',
            async (_case, override) => {
                expect(
                    await stage(provider, history([{ ...STREAM, ...override }]))
                ).toEqual([])
            }
        )

        it.each([
            ['true', true, 1],
            ['a non-zero number', 2, 2],
            ['zero', 0, 0],
            ['a numeric text', ' 12 ', 12],
            ['a blank text', ' ', 0],
            ['a non-numeric text', 'yes', NaN],
            ['an object', {}, NaN],
            // Accepted gap: JS Number([]) is 0.
            ['an array', [], NaN],
        ])(
            'converts %s in a flag or offline_timestamp as JS Number() did',
            async (_case, value, number) => {
                const [row] = await stage(
                    provider,
                    history([
                        { ...STREAM, shuffle: value, offline_timestamp: value },
                    ])
                )

                expect(row.offline_timestamp).toBe(number)
                expect(row.shuffle).toBe(number !== 0 && !Number.isNaN(number))
            }
        )

        it('writes an object in a text key as JSON (accepted gap)', async () => {
            // The legacy Arrow builder wrote String(value): [object Object].
            const [row] = await stage(
                provider,
                history([{ ...STREAM, reason_end: { a: 1 } }])
            )
            expect(row.reason_end).toBe('{"a":1}')
        })

        it('rejects a file that is not JSON', async () => {
            await expect(
                stage(
                    provider,
                    new File(
                        ['invalid json'],
                        'Streaming_History_Audio_2024.json'
                    )
                )
            ).rejects.toThrow('Expected JSON array of streaming records')
        })
    })
})
