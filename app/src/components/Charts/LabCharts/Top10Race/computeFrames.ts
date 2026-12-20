import type { Top10RaceQueryResult } from './query'
import { BAR_CHART_COLORS } from '../barChartColors'

type EntityScore = {
    label: string
    play_count: number
}

type Frame = {
    dateTs: number
    top10: EntityScore[]
    maxScore: number
}

export function computeTop10RaceFrames(data: Top10RaceQueryResult[]): {
    frames: Frame[]
    entityColors: Map<string, string>
} {
    const uniqueDates = Array.from(
        new Set(data.map((d) => d.stream_date_ts))
    ).sort((a, b) => a - b)

    const currentScores = new Map<string, number>()
    const allFrames: Frame[] = []
    const colorMap = new Map<string, string>()
    let colorIdx = 0

    const dataByDate = new Map<number, typeof data>()
    for (const row of data) {
        if (!dataByDate.has(row.stream_date_ts)) {
            dataByDate.set(row.stream_date_ts, [])
        }
        dataByDate.get(row.stream_date_ts)!.push(row)
    }

    for (const dateTs of uniqueDates) {
        const dayEvents = dataByDate.get(dateTs) || []
        for (const event of dayEvents) {
            currentScores.set(event.entity_name, event.play_count)
            if (!colorMap.has(event.entity_name)) {
                colorMap.set(
                    event.entity_name,
                    BAR_CHART_COLORS[colorIdx % BAR_CHART_COLORS.length]
                )
                colorIdx++
            }
        }

        const sortedEntities = Array.from(currentScores.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)

        allFrames.push({
            dateTs,
            top10: sortedEntities.map(([label, play_count]) => ({
                label,
                play_count,
            })),
            maxScore: Math.max(1, sortedEntities[0]?.[1] || 1),
        })
    }

    return { frames: allFrames, entityColors: colorMap }
}
