import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DuckDBConnection } from '@duckdb/node-api'
import { TABLE } from '../../../../db/queries/constants'
import type { EntityType } from '../shared/types'
import { BAR_CHART_COLORS } from '../barChartColors'
import type { GhostEntry } from './GhostLeaderboard'
import { computeBillboardRaceFrames } from './computeFrames'
import {
    queryTop10BillboardRace,
    type Top10BillboardRaceQueryResult,
} from './query'

const seedPath =
    'src/components/Charts/LabCharts/Top10BillboardRace/fixtures/seed.json'

// Verbatim copy of the frames memo of Top10BillboardRaceView before the
// lazy-decay optimization: the reference the optimized code must match.
type Frame = {
    periodTs: number
    top10: { label: string; score: number; periodsInTop10: number }[]
    maxScore: number
    ghostRanking: GhostEntry[]
}
const LAMBDA = 0.2

function referenceFrames(data: Top10BillboardRaceQueryResult[]) {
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

const SCORE_RELATIVE_TOLERANCE = 1e-9

function relativeError(actual: number, expected: number) {
    if (actual === expected) return 0
    return Math.abs(actual - expected) / Math.max(Math.abs(expected), 1e-300)
}

// Exact on everything but scores, which may differ by float rounding.
function expectParity(data: Top10BillboardRaceQueryResult[]) {
    const expected = referenceFrames(data)
    const actual = computeBillboardRaceFrames(data)

    expect([...actual.entityColors]).toEqual([...expected.entityColors])
    expect(actual.streakRecord).toEqual(expected.streakRecord)
    expect(actual.frames).toHaveLength(expected.frames.length)

    let maxError = 0
    actual.frames.forEach((frame, i) => {
        const ref = expected.frames[i]
        expect(frame.periodTs).toBe(ref.periodTs)
        expect(frame.ghostRanking).toEqual(ref.ghostRanking)
        expect(
            frame.top10.map(({ label, periodsInTop10 }) => ({
                label,
                periodsInTop10,
            }))
        ).toEqual(
            ref.top10.map(({ label, periodsInTop10 }) => ({
                label,
                periodsInTop10,
            }))
        )
        const errors = [
            relativeError(frame.maxScore, ref.maxScore),
            ...frame.top10.map((e, j) =>
                relativeError(e.score, ref.top10[j].score)
            ),
        ]
        maxError = Math.max(maxError, ...errors)
    })
    expect(maxError).toBeLessThan(SCORE_RELATIVE_TOLERANCE)
    return { expected, maxError }
}

// Deterministic PRNG (mulberry32) so the generated datasets never change.
function mulberry32(seed: number) {
    let a = seed
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

const WEEK_MS = 7 * 86_400_000
const START_TS = 1_577_664_000_000 // 2019-12-30, a Monday

// Same shape as the billboard SQL output: one row per (period, entity) with
// the period's play count, rows ordered by period. Each entity alternates
// active and silent stretches of 5-60 periods (long enough for its score to
// fall under the 0.01 threshold, then come back). The first `twins` entities
// have a twin with the exact same history, so their scores tie exactly.
function generateDataset({
    entities,
    periods,
    picksPerPeriod,
    twins,
    seed,
}: {
    entities: number
    periods: number
    picksPerPeriod: number
    twins: number
    seed: number
}): Top10BillboardRaceQueryResult[] {
    const random = mulberry32(seed)
    const cycle = Array.from({ length: entities }, () => ({
        length: 5 + Math.floor(random() * 56),
        offset: Math.floor(random() * 120),
    }))
    const rows: Top10BillboardRaceQueryResult[] = []
    for (let p = 0; p < periods; p++) {
        const period_ts = START_TS + p * WEEK_MS
        const seen = new Set<number>()
        for (let i = 0; i < picksPerPeriod; i++) {
            // Skewed pick: low indexes are more popular.
            const idx = Math.floor(random() ** 2 * entities)
            const { length, offset } = cycle[idx]
            if (seen.has(idx) || Math.floor((p + offset) / length) % 2 === 1)
                continue
            seen.add(idx)
            const period_plays = 1 + Math.floor(random() * 3)
            rows.push({ period_ts, entity_name: `Entity ${idx}`, period_plays })
            if (idx < twins)
                rows.push({
                    period_ts,
                    entity_name: `Entity ${idx} twin`,
                    period_plays,
                })
        }
    }
    return rows
}

describe('computeBillboardRaceFrames parity with the original implementation', () => {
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

    it('matches on the view test data', () => {
        expectParity([
            {
                period_ts: 1704067200000,
                entity_name: 'Artist A',
                period_plays: 10,
            },
            {
                period_ts: 1704067200000,
                entity_name: 'Artist B',
                period_plays: 5,
            },
            {
                period_ts: 1704672000000,
                entity_name: 'Artist A',
                period_plays: 12,
            },
            {
                period_ts: 1704672000000,
                entity_name: 'Artist B',
                period_plays: 8,
            },
        ])
    })

    it('matches on empty data', () => {
        expectParity([])
    })

    it.each<EntityType>(['artists', 'tracks', 'albums'])(
        'matches on the seed fixture (%s)',
        async (entityType) => {
            const result = await conn.runAndReadAll(
                queryTop10BillboardRace(undefined, entityType)
            )
            // The SQL only orders by period: sort ties by name for a stable input.
            const rows = (
                result.getRowObjects() as unknown as Top10BillboardRaceQueryResult[]
            ).toSorted(
                (a, b) =>
                    a.period_ts - b.period_ts ||
                    a.entity_name.localeCompare(b.entity_name)
            )
            expectParity(rows)
        }
    )

    it('matches on a large generated dataset with ties and comebacks', () => {
        const data = generateDataset({
            entities: 2_500,
            periods: 600,
            picksPerPeriod: 60,
            twins: 50,
            seed: 42,
        })
        expect(new Set(data.map((d) => d.entity_name)).size).toBeGreaterThan(
            2_000
        )
        expect(new Set(data.map((d) => d.period_ts)).size).toBe(600)

        const { expected } = expectParity(data)

        // The dataset exercises exact score ties inside the top 10, and
        // entities that leave the top 10 and come back.
        const hasTie = expected.frames.some((f) =>
            f.top10.some((e, i) => i > 0 && e.score === f.top10[i - 1].score)
        )
        expect(hasTie).toBe(true)
        const appearances = new Map<string, number[]>()
        expected.frames.forEach((f, i) =>
            f.top10.forEach((e) =>
                appearances.set(e.label, [
                    ...(appearances.get(e.label) ?? []),
                    i,
                ])
            )
        )
        const hasComeback = [...appearances.values()].some((frames) =>
            frames.some((f, i) => i > 0 && f - frames[i - 1] > 1)
        )
        expect(hasComeback).toBe(true)
    })

    it('matches over more periods than a decay factor fits in a double', () => {
        // exp(-0.2 × 4 000) underflows a double: covers score renormalization.
        expectParity(
            generateDataset({
                entities: 40,
                periods: 4_000,
                picksPerPeriod: 8,
                twins: 3,
                seed: 7,
            })
        )
    })
})
