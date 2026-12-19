import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { YearRaceView } from './YearRaceView'
import type { YearRaceQueryResult } from './query'
import { BAR_CHART_COLORS } from '../barChartColors'

const JAN_1 = Date.UTC(2000, 0, 1)
const JAN_2 = Date.UTC(2000, 0, 2)
const DEC_31 = Date.UTC(2000, 11, 31)

const utcLabel = (ts: number, options: Intl.DateTimeFormatOptions) =>
    new Date(ts).toLocaleDateString(undefined, { ...options, timeZone: 'UTC' })

// 2024 leads on 1 January, 2023 takes the lead on 2 January. The later
// year comes first so colours cannot follow the order of the rows.
const mockData: YearRaceQueryResult[] = [
    { calendar_day_ts: JAN_1, stream_year: 2024, play_count: 5 },
    { calendar_day_ts: JAN_1, stream_year: 2023, play_count: 2 },
    { calendar_day_ts: JAN_2, stream_year: 2024, play_count: 6 },
    { calendar_day_ts: JAN_2, stream_year: 2023, play_count: 9 },
]

const showFrame = (idx: number) =>
    fireEvent.change(
        screen.getByRole('slider', { name: 'Animation timeline' }),
        { target: { value: String(idx) } }
    )

const yearLabels = () =>
    screen.getAllByText(/^\d{4}$/).map((el) => el.textContent)

describe('YearRaceView', () => {
    // Calendar days are UTC midnights: a timezone behind UTC would shift
    // them to the previous day unless they are formatted in UTC.
    let originalTZ: string | undefined
    beforeEach(() => {
        originalTZ = process.env.TZ
        process.env.TZ = 'America/Los_Angeles'
    })
    afterEach(() => {
        if (originalTZ === undefined) delete process.env.TZ
        else process.env.TZ = originalTZ
    })

    it('shows the calendar day without a year in the frame header', () => {
        render(<YearRaceView data={mockData} />)

        const heading = screen.getByRole('heading', { level: 4 })
        expect(heading.textContent).toContain(
            utcLabel(JAN_1, { month: 'long', day: 'numeric' })
        )
        expect(heading.textContent).not.toContain('2000')
    })

    it('ranks years by cumulative streams with their stream count', () => {
        render(<YearRaceView data={mockData} />)

        expect(yearLabels()).toEqual(['2024', '2023'])
        expect(screen.getByText('5')).toBeDefined()
        expect(screen.getByText('2')).toBeDefined()
    })

    it('re-sorts the bars when the lead changes', () => {
        render(<YearRaceView data={mockData} />)

        showFrame(1)

        expect(yearLabels()).toEqual(['2023', '2024'])
        expect(screen.getByText('9')).toBeDefined()
    })

    it('assigns colours to years in chronological order', () => {
        render(<YearRaceView data={mockData} />)

        const barOf = (year: string) =>
            screen.getByText(year).parentElement!.previousElementSibling!

        expect(yearLabels()).toEqual(['2024', '2023'])
        expect(barOf('2023').className).toContain(BAR_CHART_COLORS[0])
        expect(barOf('2024').className).toContain(BAR_CHART_COLORS[1])

        showFrame(1)

        expect(yearLabels()).toEqual(['2023', '2024'])
        expect(barOf('2023').className).toContain(BAR_CHART_COLORS[0])
        expect(barOf('2024').className).toContain(BAR_CHART_COLORS[1])
    })

    it('ranks the earlier year first when counts are tied', () => {
        const data: YearRaceQueryResult[] = [
            { calendar_day_ts: JAN_1, stream_year: 2024, play_count: 4 },
            { calendar_day_ts: JAN_1, stream_year: 2022, play_count: 4 },
            { calendar_day_ts: JAN_1, stream_year: 2023, play_count: 4 },
        ]
        render(<YearRaceView data={data} />)

        expect(yearLabels()).toEqual(['2022', '2023', '2024'])
    })

    it('shows at most 5 years', () => {
        const data: YearRaceQueryResult[] = Array.from(
            { length: 7 },
            (_, i) => ({
                calendar_day_ts: JAN_1,
                stream_year: 2010 + i,
                play_count: i + 1,
            })
        )
        render(<YearRaceView data={data} />)

        const labels = yearLabels()
        expect(labels).toEqual(['2016', '2015', '2014', '2013', '2012'])
    })

    it('shows months without a year in the control bar', () => {
        const data: YearRaceQueryResult[] = [
            ...mockData,
            { calendar_day_ts: DEC_31, stream_year: 2023, play_count: 9 },
            { calendar_day_ts: DEC_31, stream_year: 2024, play_count: 6 },
        ]
        const { container } = render(<YearRaceView data={data} />)
        const controlBar = within(
            container.querySelector('input[type="range"]')!.parentElement!
        )

        expect(
            controlBar.getByText(utcLabel(JAN_1, { month: 'short' }))
        ).toBeDefined()
        expect(
            controlBar.getByText(utcLabel(DEC_31, { month: 'short' }))
        ).toBeDefined()
    })
})
