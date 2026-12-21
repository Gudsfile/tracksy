import { useCallback, useEffect, useState } from 'react'
import { queryDBAsJSON } from '../db/queries/queryDB'
import { DATA_LOADED_EVENT } from '../db/dataSignal'
import {
    type SummarizeDataQueryResult,
    summarizeQuery,
} from '../components/Charts/Summarize/summarizeQuery'

const YEAR_DEBOUNCE_MS = 250

function latestYearOf(summarize: SummarizeDataQueryResult) {
    return new Date(Number(summarize.max_datetime)).getFullYear()
}

/**
 * Year selection of a chart view. `year` follows the sidebar; `chartYear`
 * follows it after a debounce, so rapid clicks do not query every year. When
 * data loads (view open or new upload), both jump to the latest year at once:
 * the charts never render with a placeholder year first.
 */
export function useViewYear() {
    const [summarize, setSummarize] = useState<SummarizeDataQueryResult>()
    const [year, setYear] = useState<number>()
    const [chartYear, setChartYear] = useState<number>()

    const loadSummarize = useCallback(async () => {
        try {
            const results =
                await queryDBAsJSON<SummarizeDataQueryResult>(summarizeQuery)
            const loaded = results[0] || undefined
            setSummarize(loaded)
            if (loaded) {
                setYear(latestYearOf(loaded))
                setChartYear(latestYearOf(loaded))
            }
        } catch {
            // DB not ready yet (no data loaded): nothing to show
        }
    }, [])

    useEffect(() => {
        loadSummarize()
        window.addEventListener(DATA_LOADED_EVENT, loadSummarize)
        return () =>
            window.removeEventListener(DATA_LOADED_EVENT, loadSummarize)
    }, [loadSummarize])

    useEffect(() => {
        if (year === chartYear) return
        const id = setTimeout(() => setChartYear(year), YEAR_DEBOUNCE_MS)
        return () => clearTimeout(id)
    }, [year, chartYear])

    return {
        summarize,
        latestYear: summarize ? latestYearOf(summarize) : undefined,
        year,
        setYear,
        chartYear,
    }
}
