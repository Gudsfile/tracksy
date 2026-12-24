-- Tracksy custom CSV, every column read as text; a column missing from the
-- CSV reads as NULL. Rows need a ts and a track_uri; other columns fall back
-- to placeholders.
-- Gap: ms_played is parsed as a DuckDB double, not with JS Number() ('inf'
-- and '1_000' parse, '0x10' does not).
-- Gap: union all by name matches column names case-insensitively, so a
-- header in another case (e.g. TS,TRACK_URI) is read, where the legacy
-- pipeline ignored it.
with custom_rows as (
    select *
    from
        read_csv(
            ${file},
            header = true,  -- noqa: RF04
            all_varchar = true
        )
    union all by name
    select
        unnest({
            'ts': null::varchar,
            'track_uri': null::varchar,
            'track_name': null::varchar,
            'artist_name': null::varchar,
            'album_name': null::varchar,
            'ms_played': null::varchar,
            'platform': null::varchar
        })
    where false
),

parsed_rows as (
    select
        custom_rows['ts'] as ts,
        custom_rows['track_uri'] as track_uri,
        coalesce(custom_rows['track_name'], 'Unknown Track') as track_name,
        coalesce(custom_rows['artist_name'], 'Unknown Artist') as artist_name,
        coalesce(custom_rows['album_name'], 'Unknown Album') as album_name,
        coalesce(custom_rows['platform'], 'Unknown Device') as platform,
        coalesce(
            try_cast(trim(custom_rows['ms_played']) as double), 0
        ) as play_duration
    from custom_rows
),

typed_rows as (
    select
        ts,
        track_uri,
        track_name,
        artist_name,
        album_name,
        platform,
        if(
            isnan(play_duration) or play_duration < 0, 0, play_duration
        ) as ms_played
    from parsed_rows
)

select
    ts,
    track_uri,
    track_name,
    artist_name,
    album_name,
    ms_played,
    platform
from typed_rows
where
    ts is not null
    and track_uri is not null
    and ms_played >= 30000
