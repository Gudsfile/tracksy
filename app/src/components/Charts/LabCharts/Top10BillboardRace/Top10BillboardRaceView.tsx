import { useMemo } from 'react'
import type { Top10BillboardRaceQueryResult } from './query'
import type { EntityType } from '../shared/types'
import { GhostLeaderboard } from './GhostLeaderboard'
import { InsightCard } from '../../SimpleCharts/shared/InsightCard'
import { computeBillboardRaceFrames } from './computeFrames'
import { RaceControlBar } from '../Common/RaceControlBar'
import { useRacePlayback } from '../Common/useRacePlayback'

type Props = {
    data: Top10BillboardRaceQueryResult[]
    entityType: EntityType
}

const BASE_SPEED = 240
const BAR_STRIDE = 44
const SCORE_COL_WIDTH = 62

export function Top10BillboardRaceView({ data, entityType }: Props) {
    const { frames, entityColors, streakRecord } = useMemo(
        () => computeBillboardRaceFrames(data),
        [data]
    )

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
        entityType,
    })

    const currentFrame = frames[currentFrameIdx]

    const activeLabels = useMemo(
        () => new Set(currentFrame?.top10.map((e) => e.label) ?? []),
        [currentFrame]
    )

    if (!currentFrame) return null

    return (
        <div ref={containerRef} className="flex flex-col gap-4 w-full">
            <h4 className="text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100">
                {'Week of ' +
                    new Date(currentFrame.periodTs).toLocaleDateString(
                        undefined,
                        {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        }
                    )}
                <span className="text-sm font-normal text-gray-400 dark:text-gray-500 ml-2 font-sans">
                    · weekly
                </span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-gray-200 dark:border-slate-700/50 pb-4 md:pb-0 md:pr-6 flex flex-col gap-4">
                    <GhostLeaderboard
                        ranking={currentFrame.ghostRanking}
                        activeLabels={activeLabels}
                    />
                    {streakRecord.weeks > 0 && (
                        <InsightCard>
                            <div className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                                🔥 Longest streak
                            </div>
                            {currentFrameIdx >= frames.length - 1 ? (
                                <div>
                                    <span className="font-bold">
                                        {streakRecord.label}
                                    </span>
                                    <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-1">
                                        {streakRecord.weeks} consecutive weeks
                                    </span>
                                </div>
                            ) : (
                                <div className="text-xs text-gray-400 dark:text-gray-500 italic">
                                    Watch till the end to find out…
                                </div>
                            )}
                        </InsightCard>
                    )}
                </div>

                <div className="md:col-span-2 flex flex-col">
                    <div
                        className="flex justify-end"
                        style={{ paddingRight: SCORE_COL_WIDTH }}
                    >
                        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                            score
                        </span>
                    </div>

                    <div
                        className="relative w-full mt-4"
                        style={{
                            height: currentFrame.top10.length * BAR_STRIDE,
                        }}
                    >
                        {currentFrame.top10.map((item, index) => {
                            const widthPercent =
                                (item.score / currentFrame.maxScore) * 100
                            const topPos = index * BAR_STRIDE

                            return (
                                <div
                                    key={item.label}
                                    title={`${item.periodsInTop10} weeks in top 10`}
                                    className="absolute left-0 flex items-center w-full transition-all duration-300 ease-linear"
                                    style={{
                                        top: `${topPos}px`,
                                        zIndex: 10 - index,
                                    }}
                                >
                                    <div className="w-full relative h-9">
                                        <div
                                            className={`absolute top-0 left-0 h-full rounded-r-md transition-all duration-300 ease-linear ${entityColors.get(item.label)}`}
                                            style={{
                                                width: `${widthPercent}%`,
                                                opacity: 0.8,
                                            }}
                                        />
                                        <div
                                            className="absolute left-2 h-full flex items-center font-medium text-sm text-gray-900 dark:text-white drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis"
                                            style={{
                                                width: 'calc(100% - 16px)',
                                            }}
                                        >
                                            <span className="font-bold w-6 text-right mr-2 opacity-70">
                                                #{index + 1}
                                            </span>
                                            {item.label}
                                        </div>
                                    </div>
                                    <div
                                        className="ml-2 text-sm font-mono text-right text-gray-600 dark:text-gray-300 transition-all duration-300 ease-linear"
                                        style={{ minWidth: SCORE_COL_WIDTH }}
                                    >
                                        {Math.round(
                                            item.score
                                        ).toLocaleString()}
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    <p className="text-[10px] text-gray-400 dark:text-gray-600 text-center mt-2">
                        Score = Σ streams × e^(−0.2×Δweeks)
                    </p>
                </div>
            </div>

            {frames.length > 1 && (
                <RaceControlBar
                    frameCount={frames.length}
                    startTs={frames[0].periodTs}
                    endTs={frames[frames.length - 1].periodTs}
                    currentFrameIdx={currentFrameIdx}
                    speedMultiplier={speedMultiplier}
                    isPlaying={isPlaying}
                    onFrameChange={onFrameChange}
                    onSpeedChange={onSpeedChange}
                    onPlayPause={onPlayPause}
                />
            )}
        </div>
    )
}
