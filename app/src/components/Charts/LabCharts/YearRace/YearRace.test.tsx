import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import * as queryDB from '../../../../db/queries/queryDB'
import { DATA_LOADED_EVENT } from '../../../../db/dataSignal'
import type { YearRaceQueryResult } from './query'
import { YearRace } from '.'

const JAN_1 = Date.UTC(2000, 0, 1)

describe('YearRace', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
        // Clears the shared query cache between tests.
        window.dispatchEvent(new Event(DATA_LOADED_EVENT))
    })

    it('renders the card title and question', () => {
        vi.spyOn(queryDB, 'queryDBAsJSON').mockResolvedValue([])
        render(<YearRace year={undefined} />)

        expect(screen.getByRole('heading', { name: /Year Race/ })).toBeDefined()
        expect(
            screen.getByText(
                'Which year was my biggest, and when did it take the lead?'
            )
        ).toBeDefined()
    })

    it('shows the year empty state when a year is selected', async () => {
        const spy = vi.spyOn(queryDB, 'queryDBAsJSON').mockResolvedValue([])
        render(<YearRace year={2024} />)

        expect(
            await screen.findByText('Select "All time" to view the race')
        ).toBeDefined()
        expect(spy).not.toHaveBeenCalled()
    })

    it('shows the empty state when the dataset covers a single year', async () => {
        const data: YearRaceQueryResult[] = [
            { calendar_day_ts: JAN_1, stream_year: 2024, play_count: 3 },
        ]
        vi.spyOn(queryDB, 'queryDBAsJSON').mockResolvedValue(data)
        render(<YearRace year={undefined} />)

        expect(
            await screen.findByText('Not enough years to race (2 needed)')
        ).toBeDefined()
    })

    it('races the years when the dataset covers several years', async () => {
        const data: YearRaceQueryResult[] = [
            { calendar_day_ts: JAN_1, stream_year: 2023, play_count: 1 },
            { calendar_day_ts: JAN_1, stream_year: 2024, play_count: 3 },
        ]
        vi.spyOn(queryDB, 'queryDBAsJSON').mockResolvedValue(data)
        render(<YearRace year={undefined} />)

        expect(await screen.findByText('2023')).toBeDefined()
        expect(screen.getByText('2024')).toBeDefined()
    })
})
