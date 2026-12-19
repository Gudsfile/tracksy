import type { ReactNode } from 'react'
import { queryYearRace, type YearRaceQueryResult } from './query'
import { useDBQueryMany } from '../../../../hooks/useDBQuery'
import { YearRaceView } from './YearRaceView'
import { ChartCard } from '../../SimpleCharts/shared/ChartCard'
import { ChartCardEmpty } from '../../SimpleCharts/shared/ChartCardEmpty'

function YearRaceCard({
    isLoading,
    children,
}: {
    isLoading?: boolean
    children: ReactNode
}) {
    return (
        <ChartCard
            title="Year Race"
            emoji="🏁"
            className="md:col-span-2 lg:col-span-3"
            isLoading={isLoading}
            question="Which year was my biggest, and when did it take the lead?"
        >
            {children}
        </ChartCard>
    )
}

function AllYearsRace() {
    const { data, isLoading } = useDBQueryMany<YearRaceQueryResult>({
        query: queryYearRace(),
    })

    const rows = data ?? []
    const yearCount = new Set(rows.map((row) => row.stream_year)).size

    return (
        <YearRaceCard isLoading={isLoading && rows.length === 0}>
            {yearCount < 2 ? (
                <ChartCardEmpty message="Not enough years to race (2 needed)" />
            ) : (
                <YearRaceView data={rows} />
            )}
        </YearRaceCard>
    )
}

export function YearRace({ year }: { year: number | undefined }) {
    // The race compares years with each other: a single selected year
    // has nothing to race against.
    if (year !== undefined) {
        return (
            <YearRaceCard>
                <ChartCardEmpty message='Select "All time" to view the race' />
            </YearRaceCard>
        )
    }

    return <AllYearsRace />
}
