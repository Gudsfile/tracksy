import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DuckDBConnection } from '@duckdb/node-api'
import { TABLE } from '../../../../db/queries/constants'
import type { EntityType } from '../shared/types'
import { BAR_CHART_COLORS } from '../barChartColors'
import { computeTop10RaceFrames } from './computeFrames'
import { queryTop10Race, type Top10RaceQueryResult } from './query'

const seedPath = 'src/components/Charts/LabCharts/Top10Race/fixtures/seed.json'

// The frames algorithm before the TopN change: a stable sort of every entity
// seen so far, every day. The reference the optimized code must match.
type Frame = ReturnType<typeof computeTop10RaceFrames>['frames'][number]

function referenceFrames(data: Top10RaceQueryResult[]): {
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

const mockData: Top10RaceQueryResult[] = [
    { stream_date_ts: 1704067200000, entity_name: 'Artist A', play_count: 10 },
    { stream_date_ts: 1704067200000, entity_name: 'Artist B', play_count: 5 },
    { stream_date_ts: 1704153600000, entity_name: 'Artist A', play_count: 12 },
    { stream_date_ts: 1704153600000, entity_name: 'Artist B', play_count: 8 },
]

const DAY_MS = 86_400_000
const ENTITY_COUNT = 2_500
const DATE_COUNT = 1_200
const EVENTS_PER_DATE = 25

// Deterministic PRNG (mulberry32) so the generated dataset never changes.
function mulberry32(seed: number) {
    let a = seed
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// Same shape as the Top10Race SQL output: one row per (date, entity) with a
// cumulative play_count, rows ordered by date. Daily increments are small
// (1-2) so many entities share the same score, including at the top-10
// boundary.
function generateDataset(): Top10RaceQueryResult[] {
    const random = mulberry32(42)
    const totals = new Map<string, number>()
    const rows: Top10RaceQueryResult[] = []
    for (let day = 0; day < DATE_COUNT; day++) {
        const seen = new Set<string>()
        for (let i = 0; i < EVENTS_PER_DATE; i++) {
            // Skewed pick: low indexes are more popular.
            const idx = Math.floor(random() ** 2 * ENTITY_COUNT)
            const name = `Entity ${idx}`
            if (seen.has(name)) continue
            seen.add(name)
            const total = (totals.get(name) ?? 0) + 1 + Math.floor(random() * 2)
            totals.set(name, total)
            rows.push({
                stream_date_ts: 1_577_836_800_000 + day * DAY_MS,
                entity_name: name,
                play_count: total,
            })
        }
    }
    return rows
}

function hasTopTenBoundaryTie(data: Top10RaceQueryResult[]) {
    const frames = referenceFrames(data).frames
    const scores = new Map<string, number>()
    let rowIdx = 0
    for (const frame of frames) {
        while (data[rowIdx]?.stream_date_ts === frame.dateTs) {
            scores.set(data[rowIdx].entity_name, data[rowIdx].play_count)
            rowIdx++
        }
        const tenth = frame.top10[9]
        if (!tenth) continue
        const inTop = new Set(frame.top10.map((e) => e.label))
        for (const [name, score] of scores) {
            if (!inTop.has(name) && score === tenth.play_count) return true
        }
    }
    return false
}

describe('computeTop10RaceFrames parity', () => {
    let conn: DuckDBConnection

    beforeAll(async () => {
        conn = await DuckDBConnection.create()
        await conn.run(
            `CREATE OR REPLACE TABLE ${TABLE} AS (FROM '${seedPath}')`
        )
    })

    afterAll(() => {
        conn.closeSync()
    })

    it('matches the snapshot for the view test data', () => {
        expect(computeTop10RaceFrames(mockData)).toMatchSnapshot()
    })

    it('returns no frames for empty data', () => {
        expect(computeTop10RaceFrames([])).toEqual({
            frames: [],
            entityColors: new Map(),
        })
    })

    it.each<EntityType>(['artists', 'tracks', 'albums'])(
        'matches the snapshot for the seed fixture (%s)',
        async (entityType) => {
            const result = await conn.runAndReadAll(
                queryTop10Race(undefined, entityType)
            )
            // The SQL only orders by date: sort ties by name for a stable input.
            const rows = (
                result.getRowObjects() as unknown as Top10RaceQueryResult[]
            ).toSorted(
                (a, b) =>
                    a.stream_date_ts - b.stream_date_ts ||
                    a.entity_name.localeCompare(b.entity_name)
            )
            expect(computeTop10RaceFrames(rows)).toMatchSnapshot()
        }
    )

    it('matches the original full-sort algorithm on a large generated dataset with ties', () => {
        const data = generateDataset()
        expect(new Set(data.map((d) => d.entity_name)).size).toBeGreaterThan(
            2_000
        )
        expect(new Set(data.map((d) => d.stream_date_ts)).size).toBe(DATE_COUNT)
        expect(hasTopTenBoundaryTie(data)).toBe(true)

        const result = computeTop10RaceFrames(data)
        const reference = referenceFrames(data)
        expect(result.frames).toHaveLength(DATE_COUNT)
        expect(result.frames).toEqual(reference.frames)
        expect([...result.entityColors]).toEqual([...reference.entityColors])
    })
})
