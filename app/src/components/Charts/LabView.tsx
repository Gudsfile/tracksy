import { StreamTimeline as StreamTimelineRaw } from './LabCharts/StreamTimeline'
import { StreamVariety as StreamVarietyRaw } from './LabCharts/StreamVariety'
import { StreamDiscovery as StreamDiscoveryRaw } from './LabCharts/StreamDiscovery'
import { YearSidebar } from '../YearSidebar/YearSidebar'
import { memo } from 'react'
import { useViewYear } from '../../hooks/useViewYear'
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
    const { summarize, latestYear, year, setYear, chartYear } = useViewYear()

    const isLatestYear =
        chartYear === undefined ||
        (latestYear !== undefined && chartYear === latestYear)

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
                        <StreamTimeline year={chartYear} />
                        <StreamVariety year={chartYear} />
                        <StreamDiscovery year={chartYear} />
                        <Top10Race year={chartYear} />
                        <Top10BillboardRace year={chartYear} />
                        <AllTimeTop10Evolution year={chartYear} />
                        <ListeningStreaks
                            year={chartYear}
                            isLatestYear={isLatestYear}
                        />
                        <ListeningBingo year={chartYear} />
                        <YearRace year={chartYear} />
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
                    {summarize && <SessionAnalysisDetailed year={chartYear} />}
                </div>
            </section>
        </>
    )
}
