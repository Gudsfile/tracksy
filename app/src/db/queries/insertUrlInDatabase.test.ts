import { vi, describe, it, expect, beforeEach } from 'vitest'

import { insertUrlInDatabase } from './insertUrlInDatabase'
import * as adapters from '../../streamProvider'
import * as precompute from '../precompute'
import * as dataSignal from '../dataSignal'
import { devBus } from '../../devToolbar/devBus'
import { mockDB, mockLoadRawTable, testProvider } from './__tests__/test-utils'

function mockFetch(body = '[]') {
    return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        blob: async () => new Blob([body], { type: 'application/json' }),
    } as Response)
}

describe('insertUrlInDatabase', () => {
    beforeEach(() => {
        vi.spyOn(precompute, 'precomputeDerivedTables').mockResolvedValue(
            undefined
        )
        vi.spyOn(dataSignal, 'dispatchDataLoaded').mockImplementation(() => {})
    })

    describe('error handling', () => {
        it('should throw error when fetch fails', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(1)
            vi.spyOn(globalThis, 'fetch').mockResolvedValue({
                ok: false,
                statusText: 'Not Found',
            } as Response)

            await expect(
                insertUrlInDatabase(new URL('https://example.com/data.json'))
            ).rejects.toThrow('Failed to fetch demo data: Not Found')

            expect(loadSpy).not.toHaveBeenCalled()
        })

        it('should throw error when no provider detected', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(1)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(undefined)

            await expect(
                insertUrlInDatabase(new URL('https://example.com/data.json'))
            ).rejects.toThrow('No provider found for the demo data URL')

            expect(loadSpy).not.toHaveBeenCalled()
        })

        it('should throw error when no valid stream records', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(0)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await expect(
                insertUrlInDatabase(new URL('https://example.com/data.json'))
            ).rejects.toThrow('No valid stream records found in demo data')

            expect(loadSpy).toHaveBeenCalledTimes(1)
            expect(precompute.precomputeDerivedTables).not.toHaveBeenCalled()
        })
    })

    describe('onProgress callback', () => {
        it('calls onProgress through all stages with increasing percentages', async () => {
            mockDB()
            mockLoadRawTable(1)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())
            vi.mocked(precompute.precomputeDerivedTables).mockImplementation(
                async (_conn, _tz, onProgress) => onProgress?.('stats', 100)
            )

            const percents: number[] = []
            await insertUrlInDatabase(
                new URL('https://example.com/data.json'),
                (_stage, pct) => percents.push(pct)
            )

            expect(percents[0]).toBe(0)
            expect(percents).toEqual([...percents].sort((a, b) => a - b))
            expect(percents[percents.length - 1]).toBe(100)
        })

        it('works without onProgress (optional)', async () => {
            mockDB()
            mockLoadRawTable(1)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await expect(
                insertUrlInDatabase(new URL('https://example.com/data.json'))
            ).resolves.toBeUndefined()
        })
    })

    describe('real provider detection from URL filename', () => {
        it('should load the demo file with the Spotify provider', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(1)
            mockFetch()

            await insertUrlInDatabase(
                new URL('https://example.com/Streaming_History_Audio_2024.json')
            )

            expect(loadSpy).toHaveBeenCalledWith(conn, [
                {
                    file: expect.objectContaining({
                        name: 'Streaming_History_Audio_2024.json',
                    }),
                    provider: expect.objectContaining({ name: 'spotify' }),
                },
            ])
        })
    })

    describe('successful processing', () => {
        it('announces a one-file import before loading', async () => {
            mockDB()
            const loadSpy = mockLoadRawTable(1)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())
            const emitSpy = vi
                .spyOn(devBus, 'emit')
                .mockImplementation(() => {})

            await insertUrlInDatabase(new URL('https://example.com/data.json'))

            expect(emitSpy).toHaveBeenCalledWith('stream:import-started', {
                fileCount: 1,
            })
            const startedCall = emitSpy.mock.calls.findIndex(
                ([type]) => type === 'stream:import-started'
            )
            expect(emitSpy.mock.invocationCallOrder[startedCall]).toBeLessThan(
                loadSpy.mock.invocationCallOrder[0]
            )
        })

        it('should call precomputeDerivedTables after loading the raw table', async () => {
            const conn = mockDB()
            const loadSpy = mockLoadRawTable(1)
            mockFetch()
            vi.spyOn(adapters, 'detectProvider').mockReturnValue(testProvider())

            await insertUrlInDatabase(new URL('https://example.com/data.json'))

            const precomputeSpy = vi.mocked(precompute.precomputeDerivedTables)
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
})
