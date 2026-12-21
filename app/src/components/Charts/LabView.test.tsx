import { afterEach, beforeEach, describe, it, vi, expect } from 'vitest'
import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react'
import { DATA_LOADED_EVENT } from '../../db/dataSignal'
import { clearQueryCache } from '../../db/queries/queryDBCached'
import { LabView } from './LabView'
import { buildSessionAnalysisDetailedQuery } from './LabCharts/SessionAnalysis/query'
import * as db from '../../db/queries/queryDB'
import {
    type SummarizeDataQueryResult,
    summarizeQuery,
} from './Summarize/summarizeQuery'
import {
    type StreamTimelineQueryResult,
    queryStreamTimeline,
} from './LabCharts/StreamTimeline/query'
import {
    type AllTimeTop10EvolutionQueryResult,
    queryAllTimeTop10Evolution,
} from './LabCharts/AllTimeTop10Evolution/query'
import {
    type Top10RaceQueryResult,
    queryTop10Race,
} from './LabCharts/Top10Race/query'
import {
    type ListeningBingoQueryResult,
    listeningBingoQueryByYear,
} from './LabCharts/ListeningBingo/query'
import {
    type StreamVarietyQueryResult,
    type StreamVarietyStatsQueryResult,
    queryStreamVariety,
    queryStreamVarietyStats,
} from './LabCharts/StreamVariety/query'
import {
    type StreamDiscoveryQueryResult,
    type StreamDiscoveryStatsQueryResult,
    queryStreamDiscovery,
    queryStreamDiscoveryStats,
} from './LabCharts/StreamDiscovery/query'

const summarizedDataMock: SummarizeDataQueryResult[] = [
    {
        max_datetime: '1734134400000',
        min_datetime: '1704067200000',
    },
]

const streamTimelineResultMock: StreamTimelineQueryResult[] = [
    { ts: '2024-01-01', ms_played: 35379985, count_streams: 98 },
    { ts: '2024-02-01', ms_played: 37831018, count_streams: 103 },
    { ts: '2024-03-01', ms_played: 39959692, count_streams: 109 },
    { ts: '2024-04-01', ms_played: 30708911, count_streams: 85 },
    { ts: '2024-05-01', ms_played: 29345960, count_streams: 95 },
    { ts: '2024-06-01', ms_played: 31586380, count_streams: 90 },
    { ts: '2024-07-01', ms_played: 31898499, count_streams: 94 },
    { ts: '2024-08-01', ms_played: 33018297, count_streams: 97 },
    { ts: '2024-09-01', ms_played: 34084620, count_streams: 95 },
    { ts: '2024-10-01', ms_played: 37579102, count_streams: 100 },
    { ts: '2024-11-01', ms_played: 35533272, count_streams: 96 },
    { ts: '2024-12-01', ms_played: 17777800, count_streams: 48 },
]

const AllTimeTop10EvolutionResultMock: AllTimeTop10EvolutionQueryResult[] = [
    {
        stream_year: 2024,
        entity_name: 'Richard Snyder',
        stream_rank: 1,
        play_count: 100,
    },
]

const top10RaceResultMock: Top10RaceQueryResult[] = [
    {
        stream_date_ts: 1704067200000,
        entity_name: 'Richard Snyder',
        play_count: 100,
    },
]

const streamVarietyResultMock: StreamVarietyQueryResult[] = [
    { ts: '2024-01-01', distinct_count: 2, repeat_count: 1, total_count: 3 },
]

const streamVarietyStatsMock: StreamVarietyStatsQueryResult[] = [
    { total_distinct: 2, total_repeat: 1, total_streams: 3 },
]

const streamDiscoveryResultMock: StreamDiscoveryQueryResult[] = [
    { ts: '2024-01-01', new_count: 1, known_count: 1, total_count: 2 },
]

const streamDiscoveryStatsMock: StreamDiscoveryStatsQueryResult[] = [
    { total_new: 1, total_known: 1, total_distinct: 2 },
]

const listeningBingoResultMock: ListeningBingoQueryResult[] = [
    {
        stream_date_ts: 1704067200000,
        day_of_week: 1,
        play_hour: 12,
        cumulative_count: 10,
    },
]

it('renders all Charts', async () => {
    vi.spyOn(db, 'queryDBAsJSON').mockImplementation((query) => {
        if (query === summarizeQuery) return Promise.resolve(summarizedDataMock)
        if (query === queryStreamTimeline(2024, 'month'))
            return Promise.resolve(streamTimelineResultMock)
        if (query === queryStreamVariety(2024, 'month', 'tracks'))
            return Promise.resolve(streamVarietyResultMock)
        if (query === queryStreamVarietyStats(2024, 'tracks'))
            return Promise.resolve(streamVarietyStatsMock)
        if (query === queryStreamDiscovery(2024, 'month', 'tracks'))
            return Promise.resolve(streamDiscoveryResultMock)
        if (query === queryStreamDiscoveryStats(2024, 'tracks'))
            return Promise.resolve(streamDiscoveryStatsMock)
        if (query === queryAllTimeTop10Evolution(2024))
            return Promise.resolve(AllTimeTop10EvolutionResultMock)
        if (query === queryTop10Race(2024) || query === queryTop10Race(2006))
            return Promise.resolve(top10RaceResultMock)
        if (query === listeningBingoQueryByYear(2024))
            return Promise.resolve(listeningBingoResultMock)
        return Promise.resolve([])
    })

    render(<LabView />)

    // Year sidebar
    const yearNav = await screen.findByRole('navigation', {
        name: 'Filter by year',
    })

    await waitFor(() => {
        expect(
            within(yearNav)
                .getByRole('button', { name: '2024' })
                .getAttribute('aria-pressed')
        ).toBe('true')
    })

    await screen.findByRole('heading', { name: /Stream Timeline/ })
    await screen.findByRole('heading', {
        name: /All-Time Top 10 Artists Evolution/,
    })
    await screen.findByRole('heading', { name: /Top 10 Race/ })
    await screen.findByRole('heading', { name: /Top 10 Billboard/ })
    await screen.findByRole('heading', { name: /Year Race/ })
    await screen.findByRole('heading', { name: /Listening Bingo/ })
})

describe('year at view open', () => {
    const summarizeFor = (maxYear: number): SummarizeDataQueryResult[] => [
        {
            max_datetime: String(Date.UTC(maxYear, 5, 1)),
            min_datetime: String(Date.UTC(2020, 0, 1)),
        },
    ]
    let summarize = summarizeFor(2024)
    let queries: string[] = []

    beforeEach(() => {
        // Charts read through a module-level cache: start each test empty so
        // every chart query reaches the spy.
        clearQueryCache()
        summarize = summarizeFor(2024)
        queries = []
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
        vi.spyOn(db, 'queryDBAsJSON').mockImplementation((query) => {
            queries.push(query)
            if (query === summarizeQuery) return Promise.resolve(summarize)
            return Promise.resolve([])
        })
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    // Lets summarize resolve and the charts mount and query (no timer runs).
    const flush = async () => {
        for (let i = 0; i < 5; i++) await act(async () => {})
    }

    it('queries the charts for the latest year only, without waiting for the debounce', async () => {
        render(<LabView />)
        await flush()

        // No timer has run yet: the latest year is used on the first render.
        expect(queries).toContain(queryTop10Race(2024))
        expect(queries).not.toContain(queryTop10Race(2006))
        expect(queries).not.toContain(queryTop10Race())

        await act(async () => vi.advanceTimersByTime(1000))
        expect(queries).not.toContain(queryTop10Race(2006))
        expect(queries).not.toContain(queryTop10Race())
        expect(queries.filter((q) => q === queryTop10Race(2024))).toHaveLength(
            1
        )
    })

    it('does not query the WIP chart for All time before or after summarize', async () => {
        const allTimeWipQuery = buildSessionAnalysisDetailedQuery(undefined)
        render(<LabView />)
        expect(queries).not.toContain(allTimeWipQuery)

        await flush()
        await act(async () => vi.advanceTimersByTime(1000))

        expect(queries).not.toContain(allTimeWipQuery)
    })

    it('still switches to All time on click', async () => {
        render(<LabView />)
        await flush()

        fireEvent.click(screen.getByRole('button', { name: 'All time' }))
        await act(async () => vi.advanceTimersByTime(250))

        expect(queries).toContain(queryTop10Race())
    })

    it('resets to the latest year of newly loaded data', async () => {
        render(<LabView />)
        await flush()
        fireEvent.click(screen.getByRole('button', { name: '2021' }))
        await act(async () => vi.advanceTimersByTime(250))

        summarize = summarizeFor(2025)
        queries = []
        await act(async () => {
            window.dispatchEvent(new CustomEvent(DATA_LOADED_EVENT))
        })
        await flush()

        expect(queries).toContain(queryTop10Race(2025))
        expect(
            screen
                .getByRole('button', { name: '2025' })
                .getAttribute('aria-pressed')
        ).toBe('true')
    })
})

describe('Work in Progress section', () => {
    const summarize: SummarizeDataQueryResult[] = [
        {
            max_datetime: String(Date.UTC(2024, 5, 1)),
            min_datetime: String(Date.UTC(2020, 0, 1)),
        },
    ]
    const wipQueries = [2006, 2024, undefined].map(
        buildSessionAnalysisDetailedQuery
    )
    const WIP_CHART_TEXT = 'How have my listening sessions evolved over time?'
    let queries: string[] = []

    beforeEach(() => {
        // Charts read through a module-level cache: start each test empty so
        // every chart query reaches the spy.
        clearQueryCache()
        queries = []
        vi.spyOn(db, 'queryDBAsJSON').mockImplementation((query) => {
            queries.push(query)
            if (query === summarizeQuery) return Promise.resolve(summarize)
            return Promise.resolve([])
        })
    })

    // Lets summarize resolve and the charts mount and query.
    const flush = async () => {
        for (let i = 0; i < 5; i++) await act(async () => {})
    }
    const toggle = () =>
        screen.getByRole('button', { name: /experimental charts/i })

    it('is collapsed by default and does not query its charts', async () => {
        render(<LabView />)
        await flush()

        const button = toggle()
        expect(button.tagName).toBe('BUTTON')
        expect(button.getAttribute('type')).toBe('button')
        expect(button.getAttribute('aria-expanded')).toBe('false')
        expect(button.textContent).toMatch(/may be slow/i)
        const panelId = button.getAttribute('aria-controls')
        expect(panelId).toBeTruthy()
        expect(document.getElementById(panelId!)).not.toBeNull()

        expect(screen.queryByText(WIP_CHART_TEXT)).toBeNull()
        expect(queries.filter((q) => wipQueries.includes(q))).toEqual([])
    })

    it('mounts its charts for the current year when expanded', async () => {
        render(<LabView />)
        await flush()

        fireEvent.click(toggle())
        await flush()

        expect(toggle().getAttribute('aria-expanded')).toBe('true')
        const panel = document.getElementById(
            toggle().getAttribute('aria-controls')!
        )!
        expect(within(panel).getByText(WIP_CHART_TEXT)).toBeDefined()
        expect(queries.filter((q) => wipQueries.includes(q))).toEqual([
            buildSessionAnalysisDetailedQuery(2024),
        ])
    })

    it('unmounts its charts when collapsed again', async () => {
        render(<LabView />)
        await flush()

        fireEvent.click(toggle())
        await flush()
        fireEvent.click(toggle())
        await flush()

        expect(toggle().getAttribute('aria-expanded')).toBe('false')
        expect(screen.queryByText(WIP_CHART_TEXT)).toBeNull()
    })
})
