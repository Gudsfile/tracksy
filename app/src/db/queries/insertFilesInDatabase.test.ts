import { vi, describe, it, expect, afterEach, beforeEach } from 'vitest'

import { insertFilesInDatabase } from './insertFilesInDatabase'
import { convertArrayToFileList } from '../../utils/convertArrayToFileList'
import * as adapters from '../../streamProvider'
import * as precompute from '../precompute'
import * as dataSignal from '../dataSignal'
import { devBus } from '../../devToolbar/devBus'

import { RAW_TABLE } from './constants'

import { mockDB, mockStreamProviderWithSpy } from './__tests__/test-utils'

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

describe('insertFilesInDatabase', () => {
    let consoleSpy: {
        debug: ReturnType<typeof vi.spyOn>
        warn: ReturnType<typeof vi.spyOn>
        error: ReturnType<typeof vi.spyOn>
    }

    beforeEach(() => {
        consoleSpy = {
            debug: vi.spyOn(console, 'debug').mockImplementation(() => {}),
            warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
            error: vi.spyOn(console, 'error').mockImplementation(() => {}),
        }
        vi.spyOn(precompute, 'precomputeDerivedTables').mockResolvedValue(
            undefined
        )
        vi.spyOn(dataSignal, 'dispatchDataLoaded').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('error handling', () => {
        it('should throw error when no files provided', async () => {
            const connectionMock = mockDB()
            const { provider, processFileSpy } = mockStreamProviderWithSpy([])
            const detectProviderSpy = vi
                .spyOn(adapters, 'detectProvider')
                .mockReturnValue(provider)

            const emptyFileList = convertArrayToFileList([]) // No file

            await expect(insertFilesInDatabase(emptyFileList)).rejects.toThrow(
                'No file to process'
            )

            expect(detectProviderSpy).not.toHaveBeenCalled()
            expect(processFileSpy).not.toHaveBeenCalled()
            expect(connectionMock.query).not.toHaveBeenCalled()
            expect(connectionMock.insertArrowTable).not.toHaveBeenCalled()
            expect(consoleSpy.error).toHaveBeenCalledWith('No file to process')
        })

        it('should throw error when no valid stream records found', async () => {
            const connectionMock = mockDB()
            const { processFileSpy } = mockStreamProviderWithSpy([]) // Empty result

            const filesMock = convertArrayToFileList([
                mockFile(JSON.stringify([]), 'test.json', {
                    type: 'application/json',
                }),
            ])

            await expect(insertFilesInDatabase(filesMock)).rejects.toThrow(
                'No valid stream records found'
            )

            expect(processFileSpy).not.toHaveBeenCalled()
            expect(connectionMock.query).not.toHaveBeenCalled()
            expect(connectionMock.insertArrowTable).not.toHaveBeenCalled()
            expect(consoleSpy.error).toHaveBeenCalledWith(
                'No valid stream records found'
            )
        })
    })

    describe('file processing', () => {
        it('should skip unsupported files with warning', async () => {
            const connectionMock = mockDB()
            const supportedContent = [
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Test Song',
                    artist_name: 'Test Artist',
                    album_name: 'Test Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Test_Platform',
                },
            ]
            const { provider, processFileSpy } =
                mockStreamProviderWithSpy(supportedContent)
            vi.spyOn(adapters, 'detectProvider')
                .mockReturnValueOnce(undefined) // First file unsupported
                .mockReturnValueOnce(provider) // Second file supported

            const filesMock = convertArrayToFileList([
                mockFile('unsupported content', 'unsupported.txt', {
                    type: 'text/plain',
                }),
                mockFile(JSON.stringify(supportedContent), 'test.json', {
                    type: 'application/json',
                }),
            ])

            await insertFilesInDatabase(filesMock)

            expect(processFileSpy).toHaveBeenCalledTimes(1)
            expect(consoleSpy.warn).toHaveBeenCalledWith(
                'File unsupported.txt does not match any known provider. Skipping.'
            )
            expect(connectionMock.insertArrowTable).toHaveBeenCalledTimes(1)
        })

        it('announces the import with its parsable file count before parsing', async () => {
            mockDB()
            const { provider, processFileSpy } = mockStreamProviderWithSpy([
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Test Song',
                    artist_name: 'Test Artist',
                    album_name: 'Test Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Test_Platform',
                },
            ])
            vi.spyOn(adapters, 'detectProvider').mockImplementation((file) =>
                file.name.endsWith('.json') ? provider : undefined
            )
            const emitSpy = vi
                .spyOn(devBus, 'emit')
                .mockImplementation(() => {})

            await insertFilesInDatabase(
                convertArrayToFileList([
                    mockFile('[]', 'a.json', { type: 'application/json' }),
                    mockFile('notes', 'notes.txt', { type: 'text/plain' }),
                    mockFile('[]', 'b.json', { type: 'application/json' }),
                ])
            )

            expect(emitSpy).toHaveBeenCalledWith('stream:import-started', {
                fileCount: 2,
            })
            const startedCall = emitSpy.mock.calls.findIndex(
                ([type]) => type === 'stream:import-started'
            )
            expect(emitSpy.mock.invocationCallOrder[startedCall]).toBeLessThan(
                processFileSpy.mock.invocationCallOrder[0]
            )
        })

        it('should process multiple supported files', async () => {
            const connectionMock = mockDB()

            const dataFile1 = [
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Song 1',
                    artist_name: 'Artist 1',
                    album_name: 'Album 1',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Platform_1',
                },
            ]
            const dataFile2 = [
                {
                    track_uri: 'spotify:track:456',
                    track_name: 'Song 2',
                    artist_name: 'Artist 2',
                    album_name: 'Album 2',
                    ts: '2024-01-02T12:00:00Z',
                    ms_played: 240000,
                    platform: 'Platform_2',
                },
            ]
            const { provider: provider1, processFileSpy: processFileSpy1 } =
                mockStreamProviderWithSpy(dataFile1)
            const { provider: provider2, processFileSpy: processFileSpy2 } =
                mockStreamProviderWithSpy(dataFile2)

            vi.spyOn(adapters, 'detectProvider')
                .mockReturnValueOnce(provider1)
                .mockReturnValueOnce(provider2)

            const filesMock = convertArrayToFileList([
                mockFile(JSON.stringify(dataFile1), 'file1.json', {
                    type: 'application/json',
                }),
                mockFile(JSON.stringify(dataFile2), 'file2.json', {
                    type: 'application/json',
                }),
            ])

            await insertFilesInDatabase(filesMock)

            expect(processFileSpy1).toHaveBeenCalledTimes(1)
            expect(processFileSpy2).toHaveBeenCalledTimes(1)

            expect(connectionMock.query).toHaveBeenCalledTimes(1)
            expect(connectionMock.query).toHaveBeenCalledWith(
                `DROP TABLE IF EXISTS ${RAW_TABLE}`
            )
            expect(connectionMock.insertArrowTable).toHaveBeenCalledTimes(1)

            expect(consoleSpy.debug).toHaveBeenCalledWith(
                `Table ${RAW_TABLE} created with 2 records.`
            )
        })
    })

    describe('precomputation', () => {
        it('calls precomputeDerivedTables after insertArrowTable', async () => {
            const connectionMock = mockDB()
            const { provider } = mockStreamProviderWithSpy([
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Song',
                    artist_name: 'Artist',
                    album_name: 'Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Platform',
                },
            ])
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(provider)

            const filesMock = convertArrayToFileList([
                mockFile('[]', 'test.json', { type: 'application/json' }),
            ])

            await insertFilesInDatabase(filesMock)

            const precomputeSpy = vi.mocked(precompute.precomputeDerivedTables)
            expect(precomputeSpy).toHaveBeenCalledTimes(1)
            expect(precomputeSpy).toHaveBeenCalledWith(
                connectionMock,
                undefined,
                expect.any(Function)
            )

            const insertCallOrder = (
                connectionMock.insertArrowTable as ReturnType<typeof vi.fn>
            ).mock.invocationCallOrder[0]
            const precomputeCallOrder =
                precomputeSpy.mock.invocationCallOrder[0]
            expect(precomputeCallOrder).toBeGreaterThan(insertCallOrder)
        })
    })

    describe('onProgress callback', () => {
        it('calls onProgress starting at 0 and ending at 70+ for a single file', async () => {
            mockDB()
            const records = [
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Song',
                    artist_name: 'Artist',
                    album_name: 'Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Platform',
                },
            ]
            const { provider } = mockStreamProviderWithSpy(records)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(provider)

            const percents: number[] = []
            const onProgress = vi.fn((_stage: string, pct: number) =>
                percents.push(pct)
            )

            await insertFilesInDatabase(
                convertArrayToFileList([
                    mockFile('[]', 'test.json', { type: 'application/json' }),
                ]),
                onProgress
            )

            expect(onProgress).toHaveBeenCalled()
            expect(percents[0]).toBe(0)
            expect(percents[percents.length - 1]).toBeGreaterThanOrEqual(70)
        })

        it('works without onProgress (optional)', async () => {
            mockDB()
            const records = [
                {
                    track_uri: 'spotify:track:123',
                    track_name: 'Song',
                    artist_name: 'Artist',
                    album_name: 'Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                    platform: 'Platform',
                },
            ]
            const { provider } = mockStreamProviderWithSpy(records)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(provider)

            await expect(
                insertFilesInDatabase(
                    convertArrayToFileList([
                        mockFile('[]', 'test.json', {
                            type: 'application/json',
                        }),
                    ])
                )
            ).resolves.toBeUndefined()
        })
    })

    describe('Spotify integration', () => {
        it('should process Spotify files using the Spotify provider', async () => {
            const connectionMock = mockDB()
            const detectProviderSpy = vi.spyOn(adapters, 'detectProvider')

            const spotifyData = [
                {
                    spotify_track_uri: 'spotify:track:123',
                    master_metadata_track_name: 'Test Song',
                    master_metadata_album_artist_name: 'Test Artist',
                    master_metadata_album_album_name: 'Test Album',
                    ts: '2024-01-01T12:00:00Z',
                    ms_played: 180000,
                },
            ]

            const filesMock = convertArrayToFileList([
                mockFile(
                    JSON.stringify(spotifyData),
                    'Streaming_History_Audio_2024.json',
                    { type: 'application/json' }
                ),
                mockFile(
                    JSON.stringify(spotifyData),
                    'Streaming_History_Audio_2025.json',
                    { type: 'application/json' }
                ),
            ])

            await insertFilesInDatabase(filesMock)

            expect(detectProviderSpy).toHaveBeenCalledTimes(2)

            expect(connectionMock.query).toHaveBeenCalledTimes(1)
            expect(connectionMock.query).toHaveBeenCalledWith(
                `DROP TABLE IF EXISTS ${RAW_TABLE}`
            )
            expect(connectionMock.insertArrowTable).toHaveBeenCalledTimes(1)

            expect(consoleSpy.debug).toHaveBeenCalledWith(
                'File Streaming_History_Audio_2024.json detected as Spotify format.'
            )
            expect(consoleSpy.debug).toHaveBeenCalledWith(
                'File Streaming_History_Audio_2025.json detected as Spotify format.'
            )
        })
    })
})
