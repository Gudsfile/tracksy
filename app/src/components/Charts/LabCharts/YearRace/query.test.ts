import { afterAll, beforeAll, beforeEach, describe, it, expect } from 'vitest'
import { queryYearRace, type YearRaceQueryResult } from './query'
import { DuckDBConnection } from '@duckdb/node-api'
import { TABLE } from '../../../../db/queries/constants'
const seedPath = 'src/components/Charts/LabCharts/YearRace/fixtures/seed.json'
let conn: DuckDBConnection

const dayTs = (monthDay: string) => Date.parse(`2000-${monthDay}T00:00:00Z`)

async function runQuery(): Promise<YearRaceQueryResult[]> {
    const result = await conn.runAndReadAll(queryYearRace())
    return result.getRowObjects() as unknown as YearRaceQueryResult[]
}

function countsAt(rows: YearRaceQueryResult[], monthDay: string) {
    return Object.fromEntries(
        rows
            .filter((row) => row.calendar_day_ts === dayTs(monthDay))
            .map((row) => [row.stream_year, row.play_count])
    )
}

describe('YearRace Query', () => {
    beforeAll(async () => {
        conn = await DuckDBConnection.create()
    })

    afterAll(() => {
        conn.closeSync()
    })

    beforeEach(async () => {
        await conn.run(
            `CREATE OR REPLACE TABLE ${TABLE} AS (FROM '${seedPath}')`
        )
    })

    it('emits one row per year for each of the 366 calendar days', async () => {
        const rows = await runQuery()

        expect(rows).toHaveLength(4 * 366)

        const days = [...new Set(rows.map((row) => row.calendar_day_ts))]
        expect(days).toHaveLength(366)
        expect(days[0]).toBe(dayTs('01-01'))
        expect(days[days.length - 1]).toBe(dayTs('12-31'))
        expect(days).toContain(dayTs('02-29'))

        expect([...new Set(rows.map((row) => row.stream_year))]).toEqual([
            2020, 2021, 2022, 2024,
        ])
    })

    it('gives no bar to a year without streams', async () => {
        const rows = await runQuery()

        expect(rows.some((row) => row.stream_year === 2023)).toBe(false)
        expect(countsAt(rows, '06-14')[2024]).toBe(0)
        expect(countsAt(rows, '06-15')[2024]).toBe(1)
        expect(countsAt(rows, '12-31')[2024]).toBe(1)
    })

    it('orders rows by calendar day then year', async () => {
        const rows = await runQuery()

        expect(rows.slice(0, 5)).toEqual([
            {
                calendar_day_ts: dayTs('01-01'),
                stream_year: 2020,
                play_count: 1,
            },
            {
                calendar_day_ts: dayTs('01-01'),
                stream_year: 2021,
                play_count: 0,
            },
            {
                calendar_day_ts: dayTs('01-01'),
                stream_year: 2022,
                play_count: 1,
            },
            {
                calendar_day_ts: dayTs('01-01'),
                stream_year: 2024,
                play_count: 0,
            },
            {
                calendar_day_ts: dayTs('01-02'),
                stream_year: 2020,
                play_count: 1,
            },
        ])
    })

    it('accumulates streams from 1 January of each year', async () => {
        const rows = await runQuery()

        expect(countsAt(rows, '01-14')).toEqual({
            2020: 1,
            2021: 0,
            2022: 1,
            2024: 0,
        })
        expect(countsAt(rows, '01-15')).toEqual({
            2020: 1,
            2021: 2,
            2022: 1,
            2024: 0,
        })
        expect(countsAt(rows, '12-31')).toEqual({
            2020: 3,
            2021: 3,
            2022: 1,
            2024: 1,
        })
    })

    it('carries counts over 29 February in non-leap years', async () => {
        const rows = await runQuery()

        expect(countsAt(rows, '02-28')).toEqual({
            2020: 1,
            2021: 3,
            2022: 1,
            2024: 0,
        })
        expect(countsAt(rows, '02-29')).toEqual({
            2020: 2,
            2021: 3,
            2022: 1,
            2024: 0,
        })
        expect(countsAt(rows, '03-01')).toEqual({
            2020: 2,
            2021: 3,
            2022: 1,
            2024: 0,
        })
    })

    it('returns no rows when there is no data', async () => {
        await conn.run(`DELETE FROM ${TABLE}`)

        expect(await runQuery()).toEqual([])
    })
})
