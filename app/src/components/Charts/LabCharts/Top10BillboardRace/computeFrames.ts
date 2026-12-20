import type { Top10BillboardRaceQueryResult } from './query'
import type { GhostEntry } from './GhostLeaderboard'
import { BAR_CHART_COLORS } from '../barChartColors'

type EntityScore = {
    label: string
    score: number
    periodsInTop10: number
}

type Frame = {
    periodTs: number
    top10: EntityScore[]
    maxScore: number
    ghostRanking: GhostEntry[]
}

const LAMBDA = 0.2

export function computeBillboardRaceFrames(
    data: Top10BillboardRaceQueryResult[]
): {
    frames: Frame[]
    entityColors: Map<string, string>
    streakRecord: { label: string; weeks: number }
} {
    const uniquePeriods = [...new Set(data.map((d) => d.period_ts))].sort(
        (a, b) => a - b
    )
    const decay = Math.exp(-LAMBDA)

    const dataByPeriod = new Map<number, { label: string; plays: number }[]>()
    for (const row of data) {
        if (!dataByPeriod.has(row.period_ts))
            dataByPeriod.set(row.period_ts, [])
        dataByPeriod.get(row.period_ts)!.push({
            label: row.entity_name,
            plays: row.period_plays,
        })
    }

    const runningScores = new Map<string, number>()
    const periodsInTop10 = new Map<string, number>()
    const streakMap = new Map<string, number>()
    const allTimeMaxStreakMap = new Map<string, number>()
    const colorMap = new Map<string, string>()
    let colorIdx = 0
    const allFrames: Frame[] = []

    for (const periodTs of uniquePeriods) {
        for (const [label, score] of runningScores) {
            runningScores.set(label, score * decay)
        }

        for (const { label, plays } of dataByPeriod.get(periodTs) ?? []) {
            runningScores.set(label, (runningScores.get(label) ?? 0) + plays)
            if (!colorMap.has(label)) {
                colorMap.set(
                    label,
                    BAR_CHART_COLORS[colorIdx % BAR_CHART_COLORS.length]
                )
                colorIdx++
            }
        }

        const ranked = [...runningScores.entries()]
            .filter(([, s]) => s > 0.01)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)

        const top10Set = new Set(ranked.map(([l]) => l))

        for (const [label] of ranked) {
            periodsInTop10.set(label, (periodsInTop10.get(label) ?? 0) + 1)
            streakMap.set(label, (streakMap.get(label) ?? 0) + 1)
            const cur = streakMap.get(label)!
            if (cur > (allTimeMaxStreakMap.get(label) ?? 0)) {
                allTimeMaxStreakMap.set(label, cur)
            }
        }
        for (const [label] of runningScores) {
            if (!top10Set.has(label) && (streakMap.get(label) ?? 0) > 0) {
                streakMap.set(label, 0)
            }
        }

        const maxScore = ranked[0]?.[1] ?? 1

        const prevGhostRanking =
            allFrames.length > 0
                ? allFrames[allFrames.length - 1].ghostRanking
                : []
        const prevRankMap = new Map(
            prevGhostRanking.map((e, i) => [e.label, i])
        )

        const ghostRanking = [...periodsInTop10.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([label, weeks], i) => ({
                label,
                periodsInTop10: weeks,
                rankDelta:
                    prevGhostRanking.length === 0
                        ? null
                        : prevRankMap.has(label)
                          ? prevRankMap.get(label)! - i
                          : null,
            }))

        allFrames.push({
            periodTs,
            top10: ranked.map(([label, score]) => ({
                label,
                score,
                periodsInTop10: periodsInTop10.get(label) ?? 0,
            })),
            maxScore,
            ghostRanking,
        })
    }

    let streakRecord = { label: '', weeks: 0 }
    for (const [label, weeks] of allTimeMaxStreakMap) {
        if (weeks > streakRecord.weeks) streakRecord = { label, weeks }
    }

    return { frames: allFrames, entityColors: colorMap, streakRecord }
}
