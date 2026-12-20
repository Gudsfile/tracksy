import { useMemo } from 'react'
import type { Top10RaceQueryResult } from './query'
import type { EntityType } from '../shared/types'
import { computeTop10RaceFrames } from './computeFrames'
import { RaceControlBar } from '../Common/RaceControlBar'
import { useRacePlayback } from '../Common/useRacePlayback'

type Props = {
    data: Top10RaceQueryResult[]
    entityType: EntityType
}

const BASE_SPEED = 120
const BAR_STRIDE = 44
const STREAMS_COL_WIDTH = 60

export function Top10RaceView({ data, entityType }: Props) {
    const { frames, entityColors } = useMemo(
        () => computeTop10RaceFrames(data),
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

    if (!currentFrame) return null

    return (
        <div ref={containerRef} className="flex flex-col gap-4 w-full">
            <h4 className="text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100">
                {new Date(currentFrame.dateTs).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                })}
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
                style={{ height: currentFrame.top10.length * BAR_STRIDE }}
            >
                {currentFrame.top10.map((item, index) => {
                    const widthPercent =
                        (item.play_count / currentFrame.maxScore) * 100
                    const topPos = index * BAR_STRIDE

                    return (
                        <div
                            key={item.label}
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
                                    style={{ width: 'calc(100% - 16px)' }}
                                >
                                    <span className="font-bold w-6 text-right mr-2 opacity-70">
                                        #{index + 1}
                                    </span>
                                    {item.label}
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
                    startTs={frames[0].dateTs}
                    endTs={frames[frames.length - 1].dateTs}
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
