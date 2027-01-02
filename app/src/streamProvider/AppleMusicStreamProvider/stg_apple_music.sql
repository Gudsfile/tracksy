-- Apple Music play activity CSV, columns typed by read_csv's detection as
-- the legacy pipeline read them; a column missing from the CSV reads as NULL.
-- Event Start Timestamp is rendered as JS Date.toISOString() rendered the
-- value Arrow handed over: dates and timestamps as UTC milliseconds, numbers
-- as epoch milliseconds, anything else as text.
-- Gap: a Play Duration Milliseconds read as text is parsed as a DuckDB
-- double, not with JS Number() ('inf' parses, '0x10' does not).
-- Gap: union all by name matches column names case-insensitively, so a
-- header in another case (e.g. SONG NAME) is read, where the legacy
-- pipeline ignored it.
-- Gap: a text column read_csv types as DOUBLE (e.g. Song Name) renders 1 as
-- '1.0', where the legacy pipeline wrote '1'.
with activity as (
    select *
    from
        read_csv(
            ${file},
            header = true  -- noqa: RF04
        )
    union all by name
    select
        unnest({
            'Event Start Timestamp': null,
            'Song Name': null,
            'Album Name': null,
            'Media Type': null,
            'Play Duration Milliseconds': null,
            'Device Type': null,
            'Container Origin Type': null
        })
    where false
),

audio_plays as (
    select
        activity['Event Start Timestamp'] as event_start,
        coalesce(activity['Song Name']::varchar, '') as song_name,
        coalesce(
            try_cast(
                trim(activity['Play Duration Milliseconds']::varchar) as double
            ),
            0
        ) as play_duration,
        coalesce(activity['Album Name']::varchar, 'Unknown Album')
        as album_name,
        coalesce(activity['Device Type']::varchar, 'Unknown Device')
        as platform
    from activity
    where
        activity['Media Type']::varchar = 'AUDIO'
        and activity['Container Origin Type']::varchar
        is distinct from 'STREAM_RADIO_STATION'
),

parsed_plays as (
    select
        album_name,
        platform,
        song_name as track_name,
        case
            -- typeof() gives the column type, even for an empty cell.
            when event_start is null then ''
            when typeof(event_start) = 'TIMESTAMP WITH TIME ZONE'
                then strftime(
                    make_timestamp(
                        epoch_us(try_cast(event_start::varchar as timestamptz))
                    ),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            when
                typeof(event_start) like 'TIMESTAMP%'
                or typeof(event_start) = 'DATE'
                then strftime(
                    try_cast(event_start::varchar as timestamp),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            when typeof(event_start) in ('BIGINT', 'DOUBLE')
                then strftime(
                    make_timestamp(
                        (trunc(event_start::varchar::double) * 1000)::bigint
                    ),
                    '%Y-%m-%dT%H:%M:%S.%gZ'
                )
            else coalesce(event_start::varchar, '')
        end as ts,
        'Unknown Artist' as artist_name,
        'apple-music:' || song_name as track_uri,
        if(
            isnan(play_duration) or play_duration < 0, 0, play_duration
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
where ms_played >= 30000
