-- Spotify extended streaming history, one JSON array per file.
-- Columns: every key of current and pre-2023 exports. Unknown keys are
-- dropped.
-- Rows: music streams (with a track URI and metadata) of at least 30 s.
-- Values are typed as the legacy JS pipeline did:
-- - a stream whose track URI, metadata or ts is not a string, or whose
--   ms_played is not a number, is dropped, as the JS validation did,
-- - offline_timestamp and the flags are converted as its Arrow builder did:
--   JS Number(value), and for a flag, Number(value) neither 0 nor NaN,
-- - the other keys are text.
-- Gap: an element that is not an object (a number, string or array) or a
-- record with a duplicate key fails the import, where the legacy pipeline
-- dropped the element or kept the key's last value.
-- sqruff reads the offline key and read_json's options as keywords, hence
-- the RF04 noqa blocks.
with typed_records as (
    select
        records.username,
        records.platform,
        records.conn_country,
        records.ip_addr,
        records.ip_addr_decrypted,
        records.user_agent_decrypted,
        records.episode_name,
        records.episode_show_name,
        records.spotify_episode_uri,
        records.audiobook_title,
        records.audiobook_uri,
        records.audiobook_chapter_uri,
        records.audiobook_chapter_title,
        records.reason_start,
        records.reason_end,
        case
            when records.shuffle is null then null
            when
                json_type(records.shuffle) = 'BOOLEAN'
                then records.shuffle::boolean::double
            when json_type(records.shuffle) in ('ARRAY', 'OBJECT') then 'NaN'
            when
                json_type(records.shuffle) != 'VARCHAR'
                then records.shuffle::double
            when regexp_full_match(records.shuffle ->> '$', '\s*') then 0
            else coalesce(try_cast(records.shuffle ->> '$' as double), 'NaN')
        end::double as shuffle,
        case
            when records.skipped is null then null
            when
                json_type(records.skipped) = 'BOOLEAN'
                then records.skipped::boolean::double
            when json_type(records.skipped) in ('ARRAY', 'OBJECT') then 'NaN'
            when
                json_type(records.skipped) != 'VARCHAR'
                then records.skipped::double
            when regexp_full_match(records.skipped ->> '$', '\s*') then 0
            else coalesce(try_cast(records.skipped ->> '$' as double), 'NaN')
        end::double as skipped,
        -- noqa: disable=RF04
        case
            when records.offline is null then null
            when
                json_type(records.offline) = 'BOOLEAN'
                then records.offline::boolean::double
            when json_type(records.offline) in ('ARRAY', 'OBJECT') then 'NaN'
            when
                json_type(records.offline) != 'VARCHAR'
                then records.offline::double
            when regexp_full_match(records.offline ->> '$', '\s*') then 0
            else coalesce(try_cast(records.offline ->> '$' as double), 'NaN')
        end::double as offline,
        -- noqa: enable=RF04
        case
            when records.offline_timestamp is null then null
            when
                json_type(records.offline_timestamp) = 'BOOLEAN'
                then records.offline_timestamp::boolean::double
            when
                json_type(records.offline_timestamp) in ('ARRAY', 'OBJECT')
                then 'NaN'
            when
                json_type(records.offline_timestamp) != 'VARCHAR'
                then records.offline_timestamp::double
            when
                regexp_full_match(records.offline_timestamp ->> '$', '\s*')
                then 0
            else
                coalesce(
                    try_cast(records.offline_timestamp ->> '$' as double), 'NaN'
                )
        end::double as offline_timestamp,
        case
            when records.incognito_mode is null then null
            when
                json_type(records.incognito_mode) = 'BOOLEAN'
                then records.incognito_mode::boolean::double
            when
                json_type(records.incognito_mode) in ('ARRAY', 'OBJECT')
                then 'NaN'
            when
                json_type(records.incognito_mode) != 'VARCHAR'
                then records.incognito_mode::double
            when regexp_full_match(records.incognito_mode ->> '$', '\s*') then 0
            else
                coalesce(
                    try_cast(records.incognito_mode ->> '$' as double), 'NaN'
                )
        end::double as incognito_mode,
        if(json_type(records.ts) = 'VARCHAR', records.ts ->> '$', null) as ts,
        if(
            json_type(records.ms_played) in ('UBIGINT', 'BIGINT', 'DOUBLE'),
            records.ms_played::double,
            null
        ) as ms_played,
        if(
            json_type(records.spotify_track_uri) = 'VARCHAR',
            records.spotify_track_uri ->> '$',
            null
        ) as track_uri,
        if(
            json_type(records.master_metadata_track_name) = 'VARCHAR',
            records.master_metadata_track_name ->> '$',
            null
        ) as track_name,
        if(
            json_type(records.master_metadata_album_artist_name) = 'VARCHAR',
            records.master_metadata_album_artist_name ->> '$',
            null
        ) as artist_name,
        if(
            json_type(records.master_metadata_album_album_name) = 'VARCHAR',
            records.master_metadata_album_album_name ->> '$',
            null
        ) as album_name
    -- noqa: disable=RF04
    from
        read_json(
            ${file},
            format = 'array',
            columns = {
                ts: 'json',
                username: 'varchar',
                platform: 'varchar',
                ms_played: 'json',
                conn_country: 'varchar',
                ip_addr: 'varchar',
                ip_addr_decrypted: 'varchar',
                user_agent_decrypted: 'varchar',
                master_metadata_track_name: 'json',
                master_metadata_album_artist_name: 'json',
                master_metadata_album_album_name: 'json',
                spotify_track_uri: 'json',
                episode_name: 'varchar',
                episode_show_name: 'varchar',
                spotify_episode_uri: 'varchar',
                audiobook_title: 'varchar',
                audiobook_uri: 'varchar',
                audiobook_chapter_uri: 'varchar',
                audiobook_chapter_title: 'varchar',
                reason_start: 'varchar',
                reason_end: 'varchar',
                shuffle: 'json',
                skipped: 'json',
                offline: 'json',
                offline_timestamp: 'json',
                incognito_mode: 'json'
            }
        ) as records
-- noqa: enable=RF04
),

kept_records as (
    select
        typed_records.ts,
        typed_records.username,
        typed_records.platform,
        typed_records.ms_played,
        typed_records.conn_country,
        typed_records.ip_addr,
        typed_records.ip_addr_decrypted,
        typed_records.user_agent_decrypted,
        typed_records.episode_name,
        typed_records.episode_show_name,
        typed_records.spotify_episode_uri,
        typed_records.audiobook_title,
        typed_records.audiobook_uri,
        typed_records.audiobook_chapter_uri,
        typed_records.audiobook_chapter_title,
        typed_records.reason_start,
        typed_records.reason_end,
        typed_records.offline_timestamp,
        typed_records.track_uri,
        typed_records.track_name,
        typed_records.artist_name,
        typed_records.album_name,
        typed_records.shuffle != 0
        and not isnan(typed_records.shuffle) as shuffle,
        typed_records.skipped != 0
        and not isnan(typed_records.skipped) as skipped,
        -- noqa: disable=RF04
        typed_records.offline != 0
        and not isnan(typed_records.offline) as offline,
        -- noqa: enable=RF04
        typed_records.incognito_mode != 0
        and not isnan(typed_records.incognito_mode) as incognito_mode
    from typed_records
    where
        typed_records.track_uri is not null
        and typed_records.ts is not null
        and typed_records.track_name is not null
        and typed_records.artist_name is not null
        and typed_records.album_name is not null
        and typed_records.ms_played >= 30000
)

select
    kept_records.ts,
    kept_records.username,
    kept_records.platform,
    kept_records.ms_played,
    kept_records.conn_country,
    kept_records.ip_addr,
    kept_records.ip_addr_decrypted,
    kept_records.user_agent_decrypted,
    kept_records.episode_name,
    kept_records.episode_show_name,
    kept_records.spotify_episode_uri,
    kept_records.audiobook_title,
    kept_records.audiobook_uri,
    kept_records.audiobook_chapter_uri,
    kept_records.audiobook_chapter_title,
    kept_records.reason_start,
    kept_records.reason_end,
    kept_records.shuffle,
    kept_records.skipped,
    -- noqa: disable=RF04
    kept_records.offline,
    -- noqa: enable=RF04
    kept_records.offline_timestamp,
    kept_records.incognito_mode,
    kept_records.track_uri,
    kept_records.track_name,
    kept_records.artist_name,
    kept_records.album_name
from kept_records
