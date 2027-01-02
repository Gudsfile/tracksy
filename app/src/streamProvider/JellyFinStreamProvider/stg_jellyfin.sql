-- JellyFin playback report CSV, columns typed by read_csv's detection as the
-- legacy pipeline read them; a column missing from the CSV reads as NULL.
-- DateCreated is rendered as the legacy JS transform did: dates and
-- timestamps as JS Date.toISOString(), numbers as epoch milliseconds, text
-- with its first space turned into a T and a Z appended.
-- Gaps: without an ItemId or DateCreated column, track_uri is jellyfin:null
-- and ts nullZ, where the legacy transform wrote undefined; a PlayDuration
-- read as text is parsed as a DuckDB double, not with JS Number().
-- Gap: union all by name matches column names case-insensitively, so a
-- header in another case (e.g. itemid) is read, where the legacy
-- pipeline ignored it.
-- Gap: a text column read_csv types as DOUBLE (e.g. ItemId) renders 1 as
-- '1.0', where the legacy pipeline wrote '1'.
with report as (
    select *
    from
        read_csv(
            ${file},
            header = true  -- noqa: RF04
        )
    union all by name
    select
        unnest({
            'DateCreated': null,
            'ItemId': null,
            'ItemType': null,
            'ItemName': null,
            'ClientName': null,
            'PlayDuration': null
        })
    where false
),

audio_plays as (
    select
        report['ClientName'] as platform,
        report['DateCreated'] as date_created,
        'jellyfin:' || coalesce(report['ItemId']::varchar, 'null') as track_uri,
        if(
            typeof(report['ItemName']) = 'VARCHAR', report['ItemName'], null
        ) as track_name,
        coalesce(
            try_cast(trim(report['PlayDuration']::varchar) as double), 0
        ) as play_duration,
        '' as artist_name,
        '' as album_name
    from report
    where report['ItemType']::varchar = 'Audio'
),

parsed_plays as (
    select
        track_uri,
        track_name,
        platform,
        artist_name,
        album_name,
        case
            -- typeof() gives the column type, even for an empty cell.
            when date_created is null then 'nullZ'
            when typeof(date_created) = 'TIMESTAMP WITH TIME ZONE'
                then strftime(
                    make_timestamp(
                        epoch_us(
                            try_cast(date_created::varchar as timestamptz)
                        )
                    ),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            when
                typeof(date_created) like 'TIMESTAMP%'
                or typeof(date_created) = 'DATE'
                then strftime(
                    try_cast(date_created::varchar as timestamp),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            when typeof(date_created) in ('BIGINT', 'DOUBLE')
                then strftime(
                    make_timestamp(
                        (trunc(date_created::varchar::double) * 1000)::bigint
                    ),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            else concat(
                regexp_replace(
                    coalesce(date_created::varchar, 'null'), ' ', 'T'
                ),
                'Z'
            )
        end as ts,
        if(
            play_duration > 0 and not isnan(play_duration),
            play_duration * 1000,
            0
        ) as ms_played
    from audio_plays
)

select
    track_uri,
    track_name,
    artist_name,
    album_name,
    ts,
    ms_played,
    platform
from parsed_plays
where track_name is not null and ms_played >= 30000
