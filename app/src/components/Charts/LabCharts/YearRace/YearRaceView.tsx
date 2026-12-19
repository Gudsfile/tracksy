import { useMemo } from 'react'
import type { YearRaceQueryResult } from './query'
import { BAR_CHART_COLORS } from '../barChartColors'
import { RaceControlBar } from '../Common/RaceControlBar'
import { useRacePlayback } from '../Common/useRacePlayback'

type Props = {
    data: YearRaceQueryResult[]
}

type YearScore = {
    year: number
    play_count: number
}

type Frame = {
    dayTs: number
    topYears: YearScore[]
    maxScore: number
}

const MAX_YEARS = 5
const BASE_SPEED = 120
const BAR_STRIDE = 44
const STREAMS_COL_WIDTH = 60

// Calendar days are UTC midnights of a reference year: format them in UTC
// so the local timezone never shifts the displayed day.
const HEADER_DATE_FORMAT: Intl.DateTimeFormatOptions = {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
}
const CONTROL_BAR_DATE_FORMAT: Intl.DateTimeFormatOptions = {
    month: 'short',
    timeZone: 'UTC',
}

export function YearRaceView({ data }: Props) {
    const { frames, yearColors } = useMemo(() => {
        const years = Array.from(new Set(data.map((d) => d.stream_year))).sort(
            (a, b) => a - b
        )
        const colorMap = new Map(
            years.map((year, idx) => [
                year,
                BAR_CHART_COLORS[idx % BAR_CHART_COLORS.length],
            ])
        )

        const scoresByDay = new Map<number, YearScore[]>()
        for (const row of data) {
            if (!scoresByDay.has(row.calendar_day_ts)) {
                scoresByDay.set(row.calendar_day_ts, [])
            }
            scoresByDay.get(row.calendar_day_ts)!.push({
                year: row.stream_year,
                play_count: row.play_count,
            })
        }

        const allFrames: Frame[] = Array.from(scoresByDay.entries())
            .sort(([a], [b]) => a - b)
            .map(([dayTs, scores]) => {
                const topYears = scores
                    .toSorted(
                        (a, b) => b.play_count - a.play_count || a.year - b.year
                    )
                    .slice(0, MAX_YEARS)
                return {
                    dayTs,
                    topYears,
                    maxScore: Math.max(1, topYears[0]?.play_count || 1),
                }
            })

        return { frames: allFrames, yearColors: colorMap }
    }, [data])

    const {
        containerRef,
        currentFrameIdx,
        isPlaying,
        speedMultiplier,
        onFrameChange,
        onSpeedChange,
        onPlayPause,
    } = useRacePlayback({
        frameCount: frames.length,
        baseSpeed: BASE_SPEED,
    })

    const currentFrame = frames[currentFrameIdx]

    if (!currentFrame) return null

    return (
        <div ref={containerRef} className="flex flex-col gap-4 w-full">
            <h4 className="text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100">
                {new Date(currentFrame.dayTs).toLocaleDateString(
                    undefined,
                    HEADER_DATE_FORMAT
                )}
                <span className="text-sm font-normal text-gray-400 dark:text-gray-500 ml-2 font-sans">
                    · daily
                </span>
            </h4>

            <div
                className="flex justify-end"
                style={{ paddingRight: STREAMS_COL_WIDTH }}
            >
                <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                    streams
                </span>
            </div>

            <div
                className="relative w-full"
                style={{ height: currentFrame.topYears.length * BAR_STRIDE }}
            >
                {currentFrame.topYears.map((item, index) => {
                    const widthPercent =
                        (item.play_count / currentFrame.maxScore) * 100
                    const topPos = index * BAR_STRIDE

                    return (
                        <div
                            key={item.year}
                            className="absolute left-0 flex items-center w-full transition-all duration-300 ease-linear"
                            style={{
                                top: `${topPos}px`,
                                zIndex: MAX_YEARS - index,
                            }}
                        >
                            <div className="w-full relative h-9">
                                <div
                                    className={`absolute top-0 left-0 h-full rounded-r-md transition-all duration-300 ease-linear ${yearColors.get(item.year)}`}
                                    style={{
                                        width: `${widthPercent}%`,
                                        opacity: 0.8,
                                    }}
                                />
                                <div
                                    className="absolute left-2 h-full flex items-center font-medium text-sm text-gray-900 dark:text-white drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis"
                                    style={{ width: 'calc(100% - 16px)' }}
                                >
                                    <span className="font-bold w-6 text-right mr-2 opacity-70">
                                        #{index + 1}
                                    </span>
                                    <span>{item.year}</span>
                                </div>
                            </div>
                            <div
                                className="ml-2 text-sm font-mono text-gray-600 dark:text-gray-300 transition-all duration-300 ease-linear"
                                style={{ minWidth: STREAMS_COL_WIDTH }}
                            >
                                {item.play_count.toLocaleString()}
                            </div>
                        </div>
                    )
                })}
            </div>

            {frames.length > 1 && (
                <RaceControlBar
                    frameCount={frames.length}
                    startTs={frames[0].dayTs}
                    endTs={frames[frames.length - 1].dayTs}
                    currentFrameIdx={currentFrameIdx}
                    speedMultiplier={speedMultiplier}
                    isPlaying={isPlaying}
                    onFrameChange={onFrameChange}
                    onSpeedChange={onSpeedChange}
                    onPlayPause={onPlayPause}
                    dateFormat={CONTROL_BAR_DATE_FORMAT}
                />
            )}
        </div>
    )
}
