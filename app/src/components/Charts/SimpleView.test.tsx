import {
    SummarizeDataQueryResult,
    summarizeQuery,
} from './Summarize/summarizeQuery'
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
import { SimpleView } from './SimpleView'
import * as db from '../../db/queries/queryDB'
import {
    type ConcentrationResult,
    queryConcentrationScore,
} from './SimpleCharts/ConcentrationScore/query'
import {
    type ArtistLoyaltyResult,
    queryArtistLoyalty,
} from './SimpleCharts/ArtistLoyalty/query'
import {
    type ListeningRhythmResult,
    queryListeningRhythm,
} from './SimpleCharts/ListeningRhythm/query'
import {
    type RegularityResult,
    queryRegularity,
} from './SimpleCharts/Regularity/query'
import {
    type EvolutionResult,
    queryEvolutionOverTime,
} from './SimpleCharts/EvolutionOverTime/query'
import {
    type SeasonalResult,
    querySeasonalPatterns,
} from './SimpleCharts/SeasonalPatterns/query'
import {
    type NewVsOldResult,
    queryNewVsOld,
} from './SimpleCharts/NewVsOld/query'
import {
    type SkipRateResult,
    querySkipRate,
} from './SimpleCharts/SkipRate/query'
import {
    type RepeatResult,
    queryRepeatBehavior,
} from './SimpleCharts/RepeatBehavior/query'
import {
    type PlatformResult,
    queryPrincipalPlatform,
} from './SimpleCharts/PrincipalPlatform/query'
import {
    type FavoriteWeekdayResult,
    queryFavoriteWeekday,
} from './SimpleCharts/FavoriteWeekday/query'
import {
    type TopTracksResult,
    queryTopTracks,
} from './SimpleCharts/TopTracks/query'
import {
    type TopArtistsResult,
    queryTopArtists,
} from './SimpleCharts/TopArtists/query'
import {
    type TopAlbumsResult,
    queryTopAlbums,
} from './SimpleCharts/TopAlbums/query'

const summarizedDataMock: SummarizeDataQueryResult[] = [
    {
        max_datetime: '1734134400000',
        min_datetime: '1577836800000',
    },
]

const topTracksMock: TopTracksResult[] = [
    {
        track_name: 'Track 1',
        artist_name: 'Artist 1',
        count_streams: 1000,
        ms_played: 1000,
    },
]

const topArtistsMock: TopArtistsResult[] = [
    {
        artist_name: 'Artist 1',
        count_streams: 1000,
        ms_played: 1000,
    },
]

const topAlbumsMock: TopAlbumsResult[] = [
    {
        album_name: 'Album 1',
        artist_name: 'Artist 1',
        count_streams: 1000,
        ms_played: 1000,
    },
]

const concentrationMock: ConcentrationResult[] = [
    {
        top5_pct: 1,
        top10_pct: 10,
        top20_pct: 25,
    },
]

const artistReplayMock: ArtistLoyaltyResult[] = [
    {
        stream_bin: '1',
        artist_count: 50,
        streams_in_bin: 50,
        share_of_total_streams: 0.1,
    },
    {
        stream_bin: '2-10',
        artist_count: 30,
        streams_in_bin: 150,
        share_of_total_streams: 0.15,
    },
    {
        stream_bin: '11-100',
        artist_count: 20,
        streams_in_bin: 500,
        share_of_total_streams: 0.25,
    },
    {
        stream_bin: '101-1000',
        artist_count: 10,
        streams_in_bin: 600,
        share_of_total_streams: 0.3,
    },
    {
        stream_bin: '1000+',
        artist_count: 5,
        streams_in_bin: 700,
        share_of_total_streams: 0.2,
    },
]

const listeningRhythmMock: ListeningRhythmResult[] = [
    {
        morning: 1,
        afternoon: 10,
        evening: 25,
        night: 50,
        total: 100,
    },
]

const regularityMock: RegularityResult[] = [
    {
        days_with_streams: 1,
        total_days: 10,
        longest_pause_days: 25,
    },
]

const evolutionOverTimeMock: EvolutionResult[] = [
    {
        stream_year: 2024,
        stream_count: 100,
        ms_played: 1000,
    },
]

const seasonalPatternsMock: SeasonalResult[] = [
    {
        winter: 1,
        spring: 10,
        summer: 25,
        fall: 50,
        total: 86,
    },
]

const newVsOldMock: NewVsOldResult[] = [
    {
        new_artists_streams: 1,
        old_artists_streams: 10,
        new_artists_count: 25,
        total: 86,
    },
]

const skipRateMock: SkipRateResult[] = [
    {
        complete_listens: 1,
        skipped_listens: 10,
    },
]

const repeatBehaviorMock: RepeatResult[] = [
    {
        total_repeat_sequences: 1,
        max_consecutive: 10,
        most_repeated_track: 'track',
        avg_repeat_length: 25,
    },
]

const principalPlatformMock: PlatformResult[] = [
    {
        platform: 'platform',
        stream_count: 10,
        pct: 70,
    },
    {
        platform: 'platform2',
        stream_count: 1,
        pct: 30,
    },
]

const favoriteWeekdayMock: FavoriteWeekdayResult[] = [
    {
        day_name: 'day',
        stream_count: 1,
        pct: 10,
    },
]

it('renders all SimpleView', async () => {
    vi.spyOn(db, 'queryDBAsJSON').mockImplementation((query) => {
        if (query === summarizeQuery) return Promise.resolve(summarizedDataMock)
        if (query === queryTopTracks(2024))
            return Promise.resolve(topTracksMock)
        if (query === queryTopArtists(2024))
            return Promise.resolve(topArtistsMock)
        if (query === queryTopAlbums(2024))
            return Promise.resolve(topAlbumsMock)
        if (query === queryConcentrationScore(2024))
            return Promise.resolve(concentrationMock)
        if (query === queryArtistLoyalty(2024))
            return Promise.resolve(artistReplayMock)
        if (query === queryListeningRhythm(2024))
            return Promise.resolve(listeningRhythmMock)
        if (query === queryRegularity(2024))
            return Promise.resolve(regularityMock)
        if (query === queryEvolutionOverTime())
            return Promise.resolve(evolutionOverTimeMock)
        if (query === querySeasonalPatterns(2024))
            return Promise.resolve(seasonalPatternsMock)
        if (query === queryNewVsOld(2024)) return Promise.resolve(newVsOldMock)
        if (query === querySkipRate(2024)) return Promise.resolve(skipRateMock)
        if (query === queryRepeatBehavior(2024))
            return Promise.resolve(repeatBehaviorMock)
        if (query === queryPrincipalPlatform(2024))
            return Promise.resolve(principalPlatformMock)
        if (query === queryFavoriteWeekday(2024))
            return Promise.resolve(favoriteWeekdayMock)
        else return Promise.resolve([])
    })

    render(<SimpleView />)

    // Year sidebar
    const yearNav = await screen.findByRole('navigation', {
        name: 'Filter by year',
    })

    within(yearNav).getByRole('button', { name: 'All time' })
    within(yearNav).getByRole('button', { name: '2020' })
    await waitFor(() => {
        expect(
            within(yearNav)
                .getByRole('button', { name: '2024' })
                .getAttribute('aria-pressed')
        ).toBe('true')
    })

    await screen.findByText(
        'Not enough data for this fun fact — keep listening!'
    )
    await screen.findByRole('heading', { name: '🎵Top Tracks' })
    await screen.findByRole('heading', { name: '🎤Top Artists' })
    await screen.findByRole('heading', { name: '💿Top Albums' })
    await screen.findByRole('heading', { name: '🎯Focus Mode' })
    await screen.findByRole('heading', { name: '🤝Artist Loyalty' })
    await screen.findByRole('heading', { name: '⏰Daily Vibes' })
    await screen.findByRole('heading', { name: '⏳Consistency Meter' })
    await screen.findByRole('heading', { name: '📈Soundtrack Growth' })
    await screen.findByRole('heading', { name: '🌺Seasonal Mood' })
    await screen.findByRole('heading', { name: '🆕Fresh vs Familiar' })
    await screen.findByRole('heading', { name: '⏭️Skip Mood' })
    await screen.findByRole('heading', { name: '🔁Replay Style' })
    await screen.findByRole('heading', { name: '📱Your Sound Machine' })
    await screen.findByRole('heading', { name: '📅Your Power Day' })
    await screen.findByRole('heading', { name: '🕐Around the Clock' })
})

it('renders without crashing when queryDBAsJSON throws', async () => {
    vi.spyOn(db, 'queryDBAsJSON').mockRejectedValue(
        new Error('DB not ready yet')
    )

    render(<SimpleView />)

    // Year sidebar must not appear (summarize stays undefined when DB throws)
    await waitFor(() => {
        expect(
            screen.queryByRole('navigation', { name: 'Filter by year' })
        ).toBeNull()
    })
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
        render(<SimpleView />)
        await flush()

        // No timer has run yet: the latest year is used on the first render.
        expect(queries).toContain(queryTopTracks(2024))
        expect(queries).not.toContain(queryTopTracks())

        await act(async () => vi.advanceTimersByTime(1000))
        expect(queries).not.toContain(queryTopTracks())
        expect(queries.filter((q) => q === queryTopTracks(2024))).toHaveLength(
            1
        )
    })

    it('still switches to All time on click', async () => {
        render(<SimpleView />)
        await flush()

        fireEvent.click(screen.getByRole('button', { name: 'All time' }))
        await act(async () => vi.advanceTimersByTime(250))

        expect(queries).toContain(queryTopTracks())
    })

    it('resets to the latest year of newly loaded data', async () => {
        render(<SimpleView />)
        await flush()
        fireEvent.click(screen.getByRole('button', { name: '2021' }))
        await act(async () => vi.advanceTimersByTime(250))

        summarize = summarizeFor(2025)
        queries = []
        await act(async () => {
            window.dispatchEvent(new CustomEvent(DATA_LOADED_EVENT))
        })
        await flush()

        expect(queries).toContain(queryTopTracks(2025))
        expect(
            screen
                .getByRole('button', { name: '2025' })
                .getAttribute('aria-pressed')
        ).toBe('true')
    })
})
