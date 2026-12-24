-- Columns of stg_spotify.sql the file provides: the JSON keys at least one
-- record has, renamed as stg_spotify.sql does. The others (e.g. ip_addr in a
-- pre-2023 export) are missing from the file, not just NULL.
-- The same pass fails the import on a null record, which the legacy JS
-- validation failed on.
select distinct
    case file_keys.json_key
        when 'spotify_track_uri' then 'track_uri'
        when 'master_metadata_track_name' then 'track_name'
        when 'master_metadata_album_artist_name' then 'artist_name'
        when 'master_metadata_album_album_name' then 'album_name'
        else file_keys.json_key
    end as column_name
from (
    select
        unnest(
            json_keys(
                if(
                    json_type(records.obj) = 'NULL',
                    error('Null record in Spotify streaming history'),
                    records.obj
                )
            )
        ) as json_key
    from read_json_objects(
        ${file},
        format = 'array'
    ) as records (obj)
) as file_keys
