import { StreamTimeline as StreamTimelineRaw } from './LabCharts/StreamTimeline'
import { StreamVariety as StreamVarietyRaw } from './LabCharts/StreamVariety'
import { StreamDiscovery as StreamDiscoveryRaw } from './LabCharts/StreamDiscovery'
import { YearSidebar } from '../YearSidebar/YearSidebar'
import { memo, useState, useEffect, useCallback } from 'react'
import {
    summarizeQuery,
    type SummarizeDataQueryResult,
} from './Summarize/summarizeQuery'
import { queryDBAsJSON } from '../../db/queries/queryDB'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { DATA_LOADED_EVENT } from '../../db/dataSignal'
import { ListeningStreaks as ListeningStreaksRaw } from './LabCharts/ListeningStreaks'
import { AllTimeTop10Evolution as AllTimeTop10EvolutionRaw } from './LabCharts/AllTimeTop10Evolution'
import { ListeningBingo as ListeningBingoRaw } from './LabCharts/ListeningBingo'
import { Top10Race as Top10RaceRaw } from './LabCharts/Top10Race'
import { YearRace as YearRaceRaw } from './LabCharts/YearRace'
import { Top10BillboardRace as Top10BillboardRaceRaw } from './LabCharts/Top10BillboardRace'
import { SessionAnalysis as SessionAnalysisDetailedRaw } from './LabCharts/SessionAnalysis'

const StreamTimeline = memo(StreamTimelineRaw)
const StreamVariety = memo(StreamVarietyRaw)
const StreamDiscovery = memo(StreamDiscoveryRaw)
const ListeningStreaks = memo(ListeningStreaksRaw)
const AllTimeTop10Evolution = memo(AllTimeTop10EvolutionRaw)
const ListeningBingo = memo(ListeningBingoRaw)
const Top10Race = memo(Top10RaceRaw)
const YearRace = memo(YearRaceRaw)
const Top10BillboardRace = memo(Top10BillboardRaceRaw)
const SessionAnalysisDetailed = memo(SessionAnalysisDetailedRaw)

export function LabView() {
    const [year, setYear] = useState<number | undefined>(2006)
    const [summarize, setSummarize] = useState<
        SummarizeDataQueryResult | undefined
    >()
    const debouncedYear = useDebouncedValue(year, 250)

    const initDataSummarize = useCallback(async () => {
        try {
            const results =
                await queryDBAsJSON<SummarizeDataQueryResult>(summarizeQuery)
            setSummarize(results[0] || undefined)
        } catch {
            // DB not ready yet (no data loaded), year stays at default
        }
    }, [])

    useEffect(() => {
        initDataSummarize()
    }, [initDataSummarize])

    useEffect(() => {
        window.addEventListener(DATA_LOADED_EVENT, initDataSummarize)
        return () =>
            window.removeEventListener(DATA_LOADED_EVENT, initDataSummarize)
    }, [initDataSummarize])

    useEffect(() => {
        if (summarize)
            setYear(new Date(Number(summarize.max_datetime)).getFullYear())
    }, [summarize])

    const latestYear = summarize
        ? new Date(Number(summarize.max_datetime)).getFullYear()
        : undefined

    const isLatestYear =
        debouncedYear === undefined ||
        (latestYear !== undefined && debouncedYear === latestYear)

    return (
        <>
            {summarize && (
                <>
                    <YearSidebar
                        value={year}
                        onChange={setYear}
                        min={new Date(
                            Number(summarize.min_datetime)
                        ).getFullYear()}
                        max={new Date(
                            Number(summarize.max_datetime)
                        ).getFullYear()}
                    />
                    <div className="flex flex-col gap-4">
                        <StreamTimeline year={debouncedYear} />
                        <StreamVariety year={debouncedYear} />
                        <StreamDiscovery year={debouncedYear} />
                        <Top10Race year={debouncedYear} />
                        <Top10BillboardRace year={debouncedYear} />
                        <AllTimeTop10Evolution year={debouncedYear} />
                        <ListeningStreaks
                            year={debouncedYear}
                            isLatestYear={isLatestYear}
                        />
                        <ListeningBingo year={debouncedYear} />
                        <YearRace year={debouncedYear} />
                    </div>
                </>
            )}

            <section className="p-6 mt-12 border rounded-2xl border border-gray-300/60 dark:border-slate-700/50 shadow-lg">
                <div className="relative mb-12">
                    <div className="border-t border-gray-300"></div>
                    <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-3 py-1 text-sm font-medium rounded-full border">
                        🚧 Work in Progress
                    </span>
                </div>
                <p className="mb-4 text-gray-900 dark:text-gray-100">
                    Experimental section: the graphs below are currently under
                    development and may contain errors.
                </p>

                <div className="flex flex-col gap-4">
                    <SessionAnalysisDetailed year={debouncedYear} />
                </div>
            </section>
        </>
    )
}
