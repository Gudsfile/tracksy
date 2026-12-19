-- Every stream is mapped onto a leap reference year (2000) so that
-- 29 February always exists on the shared calendar axis.
with daily_streams as (
    select
        year(ts::datetime)::int as stream_year,
        count(*)::int as daily_plays,
        make_date(2000, month(ts::datetime), day(ts::datetime)) as calendar_day
    from ${table}
    where ts is not null
    group by stream_year, calendar_day
),

stream_years as (
    select distinct stream_year
    from daily_streams
),

calendar as (
    select calendar_day::date as calendar_day
    from
        generate_series(
            date '2000-01-01', date '2000-12-31', interval 1 day
        ) as t (calendar_day)
)

select
    stream_years.stream_year,
    coalesce(
        sum(daily_streams.daily_plays)
            over (
                partition by stream_years.stream_year
                order by
                    calendar.calendar_day asc
                rows between unbounded preceding and current row
            ),
        0
    )::int as play_count,
    epoch(calendar.calendar_day) * 1000 as calendar_day_ts
from stream_years
cross join calendar
left join daily_streams using (stream_year, calendar_day)
order by calendar_day_ts asc, stream_years.stream_year asc
