import { describe, it, expect } from 'vitest'
import {
    addParsedFile,
    formatFileCount,
    startStreamImport,
} from './streamImportStats'

const file = (fileName: string, recordCount: number, durationMs: number) => ({
    provider: 'spotify',
    fileName,
    recordCount,
    durationMs,
})

describe('streamImportStats', () => {
    it('starts empty with the expected file count', () => {
        expect(startStreamImport(3)).toEqual({
            expectedFileCount: 3,
            files: [],
            providers: [],
            recordCount: 0,
            durationMs: 0,
        })
    })

    it('defaults the expected file count to unknown', () => {
        expect(startStreamImport().expectedFileCount).toBeNull()
    })

    it('sums records and parse time across every file of the import', () => {
        const stats = [
            file('Streaming_History_Audio_2022.json', 20000, 40),
            file('Streaming_History_Audio_2023.json', 25000, 45),
            file('Streaming_History_Audio_2024.json', 18999, 31),
        ].reduce(addParsedFile, startStreamImport(3))

        expect(stats.recordCount).toBe(63999)
        expect(stats.durationMs).toBe(116)
        expect(stats.files.map((f) => f.fileName)).toEqual([
            'Streaming_History_Audio_2022.json',
            'Streaming_History_Audio_2023.json',
            'Streaming_History_Audio_2024.json',
        ])
    })

    it('lists each provider once, in parse order', () => {
        const stats = [
            file('a.json', 1, 1),
            {
                ...file('deezer-data_1234567890.xlsx', 2, 2),
                provider: 'deezer',
            },
            file('b.json', 3, 3),
        ].reduce(addParsedFile, startStreamImport())

        expect(stats.providers).toEqual(['spotify', 'deezer'])
    })

    it('does not mutate the previous stats', () => {
        const before = startStreamImport(1)
        addParsedFile(before, file('a.json', 10, 5))

        expect(before.files).toEqual([])
        expect(before.recordCount).toBe(0)
    })

    describe('formatFileCount', () => {
        it('shows parsed out of expected files', () => {
            const stats = addParsedFile(
                startStreamImport(25),
                file('a.json', 1, 1)
            )
            expect(formatFileCount(stats)).toBe('1 / 25')
        })

        it('shows only the parsed count when the import was not announced', () => {
            const stats = [file('a.json', 1, 1), file('b.json', 1, 1)].reduce(
                addParsedFile,
                startStreamImport()
            )
            expect(formatFileCount(stats)).toBe('2')
        })
    })
})
