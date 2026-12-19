import { TABLE } from '../../../../db/queries/constants'
import sqlYearRace from './YearRace.sql?raw'

export function queryYearRace() {
    return sqlYearRace.replaceAll('${table}', TABLE)
}

export type YearRaceQueryResult = {
    calendar_day_ts: number
    stream_year: number
    play_count: number
}
