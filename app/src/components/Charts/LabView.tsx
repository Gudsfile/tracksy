import { StreamTimeline as StreamTimelineRaw } from './LabCharts/StreamTimeline'
import { StreamVariety as StreamVarietyRaw } from './LabCharts/StreamVariety'
import { StreamDiscovery as StreamDiscoveryRaw } from './LabCharts/StreamDiscovery'
import { YearSidebar } from '../YearSidebar/YearSidebar'
import { memo, useId, useState } from 'react'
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
    // WIP charts can be slow on a large history: not mounted (no query, no
    // render) until the user asks for them.
    const [isWipOpen, setIsWipOpen] = useState(false)
    const wipPanelId = useId()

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

                <button
                    type="button"
                    aria-expanded={isWipOpen}
                    aria-controls={wipPanelId}
                    onClick={() => setIsWipOpen((open) => !open)}
                    className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-300/60 dark:border-slate-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
                >
                    <span aria-hidden="true">{isWipOpen ? '▾' : '▸'}</span>{' '}
                    {isWipOpen
                        ? 'Hide experimental charts'
                        : 'Show experimental charts (may be slow)'}
                </button>

                <div id={wipPanelId} className="flex flex-col gap-4 mt-4">
                    {isWipOpen && summarize && (
                        <SessionAnalysisDetailed year={chartYear} />
                    )}
                </div>
            </section>
        </>
    )
}
