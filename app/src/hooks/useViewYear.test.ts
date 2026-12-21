import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useViewYear } from './useViewYear'
import * as queryDB from '../db/queries/queryDB'
import { DATA_LOADED_EVENT } from '../db/dataSignal'
import type { SummarizeDataQueryResult } from '../components/Charts/Summarize/summarizeQuery'

const summarizeFor = (maxYear: number): SummarizeDataQueryResult[] => [
    {
        max_datetime: String(Date.UTC(maxYear, 5, 1)),
        min_datetime: String(Date.UTC(2020, 0, 1)),
    },
]

describe('useViewYear', () => {
    let summarize = summarizeFor(2024)

    beforeEach(() => {
        summarize = summarizeFor(2024)
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
        vi.spyOn(queryDB, 'queryDBAsJSON').mockImplementation(() =>
            Promise.resolve(summarize)
        )
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    // Renders the hook and records { year, chartYear } at every render.
    async function renderLoaded() {
        const renders: { year?: number; chartYear?: number }[] = []
        const hook = renderHook(() => {
            const result = useViewYear()
            renders.push({ year: result.year, chartYear: result.chartYear })
            return result
        })
        await act(async () => {})
        const chartYears = () =>
            renders
                .map((r) => r.chartYear)
                .filter((y, i, all) => i === 0 || y !== all[i - 1])
        return { ...hook, renders, chartYears }
    }

    it('sets year and chartYear together when data loads', async () => {
        const { result, renders } = await renderLoaded()

        expect(result.current.year).toBe(2024)
        expect(result.current.chartYear).toBe(2024)
        expect(result.current.latestYear).toBe(2024)
        expect(renders.every((r) => r.year === r.chartYear)).toBe(true)
    })

    it('resets both to the latest year of newly loaded data', async () => {
        const { result, renders } = await renderLoaded()
        act(() => result.current.setYear(2021))
        await act(async () => vi.advanceTimersByTime(250))
        expect(result.current.chartYear).toBe(2021)

        summarize = summarizeFor(2025)
        const before = renders.length
        await act(async () => {
            window.dispatchEvent(new CustomEvent(DATA_LOADED_EVENT))
        })

        expect(result.current.year).toBe(2025)
        expect(result.current.chartYear).toBe(2025)
        // No render with the new year in the sidebar but the old chart year.
        expect(
            renders
                .slice(before)
                .some((r) => r.year === 2025 && r.chartYear !== 2025)
        ).toBe(false)
    })

    it('applies only the last of rapid year changes, once', async () => {
        const { result, chartYears } = await renderLoaded()

        for (const year of [2021, 2022, 2023]) {
            act(() => result.current.setYear(year))
            await act(async () => vi.advanceTimersByTime(100))
        }
        expect(result.current.year).toBe(2023)
        expect(result.current.chartYear).toBe(2024)

        await act(async () => vi.advanceTimersByTime(149))
        expect(result.current.chartYear).toBe(2024)
        await act(async () => vi.advanceTimersByTime(1))
        expect(result.current.chartYear).toBe(2023)

        expect(chartYears()).toEqual([undefined, 2024, 2023])
    })

    it('cancels a pending switch when the year goes back to the chart year', async () => {
        const { result, chartYears } = await renderLoaded()

        act(() => result.current.setYear(2021))
        await act(async () => vi.advanceTimersByTime(100))
        act(() => result.current.setYear(2024))
        await act(async () => vi.advanceTimersByTime(1000))

        expect(result.current.year).toBe(2024)
        expect(result.current.chartYear).toBe(2024)
        expect(chartYears()).toEqual([undefined, 2024])
    })
})
