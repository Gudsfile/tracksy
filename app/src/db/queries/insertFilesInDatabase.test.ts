import { vi, describe, it, expect, beforeEach } from 'vitest'

import { insertFilesInDatabase } from './insertFilesInDatabase'
import { convertArrayToFileList } from '../../utils/convertArrayToFileList'
import * as adapters from '../../streamProvider'
import * as precompute from '../precompute'
import * as dataSignal from '../dataSignal'
import { devBus } from '../../devToolbar/devBus'

import { RAW_TABLE } from './constants'

import { mockDB, mockLoadRawTable, testProvider } from './__tests__/test-utils'

const jsonFile = (name: string) =>
    new File(['[]'], name, { type: 'application/json' })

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

    describe('error handling', () => {
        it('should throw error when no files provided', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(1)
            const detectProviderSpy = vi.spyOn(adapters, 'detectProvider')

            await expect(
                insertFilesInDatabase(convertArrayToFileList([]))
            ).rejects.toThrow('No file to process')

            expect(detectProviderSpy).not.toHaveBeenCalled()
            expect(loadSpy).not.toHaveBeenCalled()
            expect(consoleSpy.error).toHaveBeenCalledWith('No file to process')
        })

        it('should throw error when no valid stream records found', async () => {
            mockDB()
            mockLoadRawTable(0)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await expect(
                insertFilesInDatabase(
                    convertArrayToFileList([jsonFile('test.json')])
                )
            ).rejects.toThrow('No valid stream records found')

            expect(precompute.precomputeDerivedTables).not.toHaveBeenCalled()
            expect(consoleSpy.error).toHaveBeenCalledWith(
                'No valid stream records found'
            )
        })
    })

    describe('file processing', () => {
        it('should skip unsupported files with warning', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(1)
            const provider = testProvider()
            vi.spyOn(adapters, 'detectProvider')
                .mockReturnValueOnce(undefined)
                .mockReturnValueOnce(provider)
            const supported = jsonFile('test.json')

            await insertFilesInDatabase(
                convertArrayToFileList([
                    new File(['notes'], 'unsupported.txt'),
                    supported,
                ])
            )

            expect(consoleSpy.warn).toHaveBeenCalledWith(
                'File unsupported.txt does not match any known provider. Skipping.'
            )
            expect(loadSpy).toHaveBeenCalledWith(
                conn,
                [{ file: supported, provider }],
                expect.any(Function)
            )
        })

        it('announces the import with its parsable file count before loading', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(1)
            const provider = testProvider()
            vi.spyOn(adapters, 'detectProvider').mockImplementation((file) =>
                file.name.endsWith('.json') ? provider : undefined
            )
            const emitSpy = vi
                .spyOn(devBus, 'emit')
                .mockImplementation(() => {})

            await insertFilesInDatabase(
                convertArrayToFileList([
                    jsonFile('a.json'),
                    new File(['notes'], 'notes.txt'),
                    jsonFile('b.json'),
                ])
            )

            expect(emitSpy).toHaveBeenCalledWith('stream:import-started', {
                fileCount: 2,
            })
            const startedCall = emitSpy.mock.calls.findIndex(
                ([type]) => type === 'stream:import-started'
            )
            expect(emitSpy.mock.invocationCallOrder[startedCall]).toBeLessThan(
                loadSpy.mock.invocationCallOrder[0]
            )
        })

        it('should load every supported file in one go', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(2)
            const provider = testProvider()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(provider)
            const files = [jsonFile('file1.json'), jsonFile('file2.json')]

            await insertFilesInDatabase(convertArrayToFileList(files))

            expect(loadSpy).toHaveBeenCalledTimes(1)
            expect(loadSpy).toHaveBeenCalledWith(
                conn,
                files.map((file) => ({ file, provider })),
                expect.any(Function)
            )
            expect(consoleSpy.debug).toHaveBeenCalledWith(
                'File file1.json detected as Test Provider format.'
            )
            expect(consoleSpy.debug).toHaveBeenCalledWith(
                'File file2.json detected as Test Provider format.'
            )
            expect(consoleSpy.debug).toHaveBeenCalledWith(
                `Table ${RAW_TABLE} created with 2 records.`
            )
        })
    })

    describe('precomputation', () => {
        it('calls precomputeDerivedTables after loading the raw table', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(1)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await insertFilesInDatabase(
                convertArrayToFileList([jsonFile('test.json')])
            )

            const precomputeSpy = vi.mocked(precompute.precomputeDerivedTables)
            expect(precomputeSpy).toHaveBeenCalledTimes(1)
            expect(precomputeSpy).toHaveBeenCalledWith(
                conn,
                undefined,
                expect.any(Function)
            )
            expect(precomputeSpy.mock.invocationCallOrder[0]).toBeGreaterThan(
                loadSpy.mock.invocationCallOrder[0]
            )
            expect(dataSignal.dispatchDataLoaded).toHaveBeenCalledTimes(1)
        })
    })

    describe('onProgress callback', () => {
        it('calls onProgress starting at 0 and ending at 70+ for a single file', async () => {
            mockDB()
            mockLoadRawTable(1)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())
            vi.mocked(precompute.precomputeDerivedTables).mockImplementation(
                async (_conn, _tz, onProgress) => onProgress?.('stats', 100)
            )

            const percents: number[] = []
            const onProgress = vi.fn((_stage: string, pct: number) =>
                percents.push(pct)
            )

            await insertFilesInDatabase(
                convertArrayToFileList([jsonFile('test.json')]),
                onProgress
            )

            expect(percents[0]).toBe(0)
            expect(percents).toEqual([...percents].sort((a, b) => a - b))
            expect(percents[percents.length - 1]).toBe(100)
        })

        it('works without onProgress (optional)', async () => {
            mockDB()
            mockLoadRawTable(1)
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await expect(
                insertFilesInDatabase(
                    convertArrayToFileList([jsonFile('test.json')])
                )
            ).resolves.toBeUndefined()
        })
    })

    describe('Spotify integration', () => {
        it('should detect Spotify files with the real providers', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(2)
            const files = [
                jsonFile('Streaming_History_Audio_2024.json'),
                jsonFile('Streaming_History_Audio_2025.json'),
            ]

            await insertFilesInDatabase(convertArrayToFileList(files))

            expect(loadSpy).toHaveBeenCalledWith(
                conn,
                files.map((file) => ({
                    file,
                    provider: expect.objectContaining({ name: 'spotify' }),
                })),
                expect.any(Function)
            )
            expect(consoleSpy.debug).toHaveBeenCalledWith(
                'File Streaming_History_Audio_2024.json detected as Spotify format.'
            )
        })
    })
})
