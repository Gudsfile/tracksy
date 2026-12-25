const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_astro/LabView.C5PXD7uc.js","_astro/useViewYear.DelmpuxK.js","_astro/react-dom.D5QhDgZJ.js","_astro/rolldown-runtime.DN1TCW_I.js","_astro/InsightCard.Cgr8Icbk.js","_astro/getDB.DVPkoSse.js","_astro/devBus.DRONl0Hn.js","_astro/constants.th95jnuK.js","_astro/plot.BKDQkcC1.js","_astro/ChatView.DdfZekLt.js","_astro/assistant-config.--wmh5ya.js","_astro/preload-helper.CxMG63os.js","_astro/QueryView.DHkxMkYz.js"])))=>i.map(i=>d[i]);
import{a as e,c as t,d as n,f as r,i,l as a,n as o,o as s,r as c,t as l,u}from"./InsightCard.Cgr8Icbk.js";import{n as d}from"./react-dom.D5QhDgZJ.js";import{t as f}from"./devBus.DRONl0Hn.js";import{n as p,r as ee,t as m}from"./getDB.DVPkoSse.js";import{a as te,i as h,n as g,o as _,r as v,t as y}from"./constants.th95jnuK.js";import{a as ne,i as b,n as re,o as x,r as ie,s as S,t as ae}from"./useViewYear.DelmpuxK.js";import{a as oe,c as C,i as w,l as T,n as se,o as ce,s as le,t as E,u as ue}from"./preload-helper.CxMG63os.js";var D=d(),de="${file}",O=class{experimental=!1;providedColumnsSql;noStreamRejectionSql;validateFile(e){return this.filePattern.test(e.name)}stagingError(e){return e}async processFile(e,t){let n=performance.now(),r=await this.stage(e,t);return f.emit(`stream:parsed`,{provider:this.name,fileName:e.name,recordCount:r,durationMs:performance.now()-n}),r}async stage(e,t){let{db:n,conn:r}=await m(),i=`${t}${/\.\w+$/.exec(e.name)?.[0]??``}`;await n.registerFileHandle(i,e,p.BROWSER_FILEREADER,!0);let a=e=>e.replaceAll(de,`'${i}'`);try{await r.query(`CREATE OR REPLACE TEMP TABLE ${t} AS
${a(this.stagingSql)}`);let e=(await r.query(`SELECT count(*)::INTEGER AS n FROM ${t}`)).toArray()[0].toJSON().n;return e===0?this.noStreamRejectionSql&&await r.query(a(this.noStreamRejectionSql)):this.providedColumnsSql&&await this.dropUnprovidedColumns(t,a(this.providedColumnsSql)),e}catch(e){throw await r.query(`DROP TABLE IF EXISTS ${t}`),this.stagingError(e)}finally{await n.dropFile(i)}}async dropUnprovidedColumns(e,t){let{conn:n}=await m(),r=async e=>new Set((await n.query(e)).toArray().map(e=>String(e.toJSON().column_name))),i=await r(t),a=await r(`SELECT column_name FROM (DESCRIBE ${e})`);for(let t of a)i.has(t)||await n.query(`ALTER TABLE ${e} DROP COLUMN "${t.replaceAll(`"`,`""`)}"`)}},fe=`-- Apple Music play activity CSV, columns typed by read_csv's detection as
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
            \${file},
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
`,pe=class extends O{name=`apple-music`;displayName=`Apple Music`;acceptedFormats=`ZIP/CSV`;filePattern=/^Apple Music Play Activity\.csv$/i;fileContentType=`text/csv`;experimental=!0;stagingSql=fe},me=`-- Tracksy custom CSV, every column read as text; a column missing from the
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
            \${file},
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
`,he=class extends O{name=`custom`;displayName=`Custom`;acceptedFormats=`CSV`;filePattern=/^tracksy-custom\.csv$/i;fileContentType=`text/csv`;stagingSql=me;stagingError(e){return Error(`Failed to parse custom CSV. Check that the file has all required columns: ts, track_name, artist_name, album_name, ms_played, track_uri, platform.`,{cause:e})}},ge=`-- Deezer listening history: sheet 10_listeningHistory of the XLSX export.
-- Sheet columns are read by name from the row struct (they contain spaces);
-- a column missing from the sheet reads as NULL.
-- Text columns must hold text, as the legacy JS validation required, and a
-- kept row (a stream of at least 30 s with text track columns) without a
-- text Date fails the import, as the legacy JS transform did.
-- Gaps: the legacy transform failed on a dropped row without a text Date
-- too; here such a row may be filtered out before its Date is read. Listening
-- Time is parsed as a DuckDB double, not with JS Number(): 'inf' and '1_000'
-- now parse, hexadecimal ('0x10'), binary and octal numbers no longer do.
-- Gap: union all by name matches column names case-insensitively, so a
-- header in another case (e.g. isrc) is read, where the legacy
-- pipeline ignored it.
with sheet_rows as (
    select *
    from read_xlsx(\${file}, sheet = '10_listeningHistory')
    union all by name
    select
        unnest({
            'Song Title': null,
            'Artist': null,
            'ISRC': null,
            'Album Title': null,
            'IP Address': null,
            'Listening Time': null,
            'Platform Name': null,
            'Date': null
        })
    where false
),

parsed_rows as (
    select
        sheet_rows['IP Address'] as ip_addr,
        sheet_rows['Platform Name'] as platform,
        coalesce(
            try_cast(trim(sheet_rows['Listening Time']::varchar) as double),
            0
        ) as listening_time,
        if(
            typeof(sheet_rows['ISRC']) = 'VARCHAR',
            sheet_rows['ISRC'],
            null
        ) as track_uri,
        if(
            typeof(sheet_rows['Song Title']) = 'VARCHAR',
            sheet_rows['Song Title'],
            null
        ) as track_name,
        if(
            typeof(sheet_rows['Artist']) = 'VARCHAR',
            sheet_rows['Artist'],
            null
        ) as artist_name,
        if(
            typeof(sheet_rows['Album Title']) = 'VARCHAR',
            sheet_rows['Album Title'],
            null
        ) as album_name,
        if(
            typeof(sheet_rows['Date']) = 'VARCHAR'
            and sheet_rows['Date'] is not null,
            regexp_replace(sheet_rows['Date']::varchar, ' ', 'T') || 'Z',
            error('Deezer listening history row without a Date')
        ) as ts
    from sheet_rows
)

select
    track_uri,
    track_name,
    artist_name,
    album_name,
    ts,
    case
        when listening_time > 0 and not isnan(listening_time)
            then listening_time * 1000
        else 0
    end::double as ms_played,
    ip_addr,
    platform
from parsed_rows
where
    track_uri is not null
    and track_name is not null
    and artist_name is not null
    and album_name is not null
    and ms_played >= 30000
`,_e=`-- Columns of stg_deezer.sql the sheet provides: ip_addr and platform copy a
-- sheet column, so without it they are missing, not just NULL.
-- DESCRIBE only binds read_xlsx: it reads the sheet header, not its rows.
-- sqruff does not parse DESCRIBE, hence the noqa.
with sheet_columns as (
    select sheet.column_name as sheet_column
    -- noqa: disable=LT01,LT02
    from (
        describe select * from read_xlsx(\${file}, sheet = '10_listeningHistory')
    ) as sheet
    -- noqa: enable=LT01,LT02
)

select
    unnest([
        'track_uri',
        'track_name',
        'artist_name',
        'album_name',
        'ts',
        'ms_played'
    ]) as column_name
union all
select 'ip_addr' as column_name
from sheet_columns
where sheet_columns.sheet_column = 'IP Address'
union all
select 'platform' as column_name
from sheet_columns
where sheet_columns.sheet_column = 'Platform Name'
`,ve=`10_listeningHistory`,ye=class extends O{name=`deezer`;displayName=`Deezer`;acceptedFormats=`XLSX`;filePattern=/^deezer-data_\d+\.xlsx$/i;fileContentType=`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`;stagingSql=ge;providedColumnsSql=_e;stagingError(e){return Error(`Failed to read Deezer export: sheet "${ve}" not found. Make sure the file is a valid Deezer listening history export.`,{cause:e})}},be=`-- JellyFin playback report CSV, columns typed by read_csv's detection as the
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
            \${file},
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
`,xe=`-- Columns of stg_jellyfin.sql the report provides: platform copies the
-- ClientName column, so without it platform is missing, not just NULL.
-- DESCRIBE only binds read_csv: it reads the header and sniffs a sample, not
-- the whole file. sqruff does not parse DESCRIBE, hence the noqa.
with report_columns as (
    select report.column_name as report_column
    -- noqa: disable=LT01,LT02
    from (
        describe select * from read_csv(\${file}, header = true)
    ) as report
    -- noqa: enable=LT01,LT02
)

select
    unnest([
        'track_uri',
        'track_name',
        'artist_name',
        'album_name',
        'ts',
        'ms_played'
    ]) as column_name
union all
select 'platform' as column_name
from report_columns
where report_columns.report_column = 'ClientName'
`,Se=class extends O{name=`jellyfin`;displayName=`JellyFin`;acceptedFormats=`CSV`;filePattern=/^playback_report\.csv$/i;fileContentType=`text/csv`;experimental=!0;stagingSql=be;providedColumnsSql=xe},Ce=`-- Spotify extended streaming history, one JSON array per file.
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
            when regexp_full_match(records.shuffle ->> '$', '\\s*') then 0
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
            when regexp_full_match(records.skipped ->> '$', '\\s*') then 0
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
            when regexp_full_match(records.offline ->> '$', '\\s*') then 0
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
                regexp_full_match(records.offline_timestamp ->> '$', '\\s*')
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
            when regexp_full_match(records.incognito_mode ->> '$', '\\s*') then 0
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
            \${file},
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
`,we=`-- Columns of stg_spotify.sql the file provides: the JSON keys at least one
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
        \${file},
        format = 'array'
    ) as records (obj)
) as file_keys
`,Te=`-- Spotify files without streams that read_json accepts but the legacy
-- pipeline rejected: a blank file (JSON.parse failed on it) and a null record
-- (the JS validation failed on it). Each row raises the error. Run only when
-- the file stages no stream: a blank file never does, and with streams
-- stg_spotify_columns.sql checks for null records.
select error('Blank Spotify streaming history file') as rejection
from read_text(\${file}) as file_text
where regexp_full_match(file_text.content, '[ \\t\\n\\r]*')
union all
select error('Null record in Spotify streaming history') as rejection
from read_json_objects(\${file}, format = 'array') as records (obj)
where json_type(records.obj) = 'NULL'
`,k=[new class extends O{name=`spotify`;displayName=`Spotify`;acceptedFormats=`ZIP/JSON`;filePattern=/^Streaming_History_Audio_\d{4}(-\d{4})?(_\d+)?\.json$/i;fileContentType=`application/json`;stagingSql=Ce;providedColumnsSql=we;noStreamRejectionSql=Te;stagingError(e){return Error(`Expected JSON array of streaming records`,{cause:e})}},new ye,new pe,new he,new Se],Ee=k.map(e=>e.fileContentType);function De(e){for(let t of k)if(t.validateFile(e))return t}var Oe=e=>Ee.some(t=>t===e.type);function A(){return k.filter(e=>!e.experimental).map(e=>`${e.displayName} (${e.acceptedFormats})`)}var ke=`application/zip`,Ae=e=>e.type===ke,j=ee();function je({handleDrop:e,handleDragOver:t,handleFileUpload:n,contentTypeAccepted:r,contentTypeAcceptedMessage:i}){return(0,j.jsx)(`div`,{children:(0,j.jsxs)(`div`,{className:`flex flex-col items-center justify-center p-6 border border-2 border-dashed border-gray-300/60 dark:border-slate-700/50 text-gray-900 dark:text-gray-200 rounded-lg bg-gray-100 dark:bg-slate-800/50 hover:bg-gray-200 dark:hover:bg-slate-700/50 transition-all cursor-pointer`,onDrop:e,"aria-label":`dropzone`,onDragOver:t,children:[(0,j.jsx)(`input`,{type:`file`,className:`hidden`,id:`fileInput`,"aria-label":`upload file`,onChange:n,accept:r}),(0,j.jsxs)(`label`,{htmlFor:`fileInput`,className:`text-sm cursor-pointer text-center`,children:[`Drag and drop or click to upload your music streaming data files`,(0,j.jsx)(`br`,{}),i]})]})})}var Me=e=>{let t=new DataTransfer;return e.forEach(e=>t.items.add(e)),t.files},Ne=Symbol(`Comlink.proxy`),Pe=Symbol(`Comlink.endpoint`),Fe=Symbol(`Comlink.releaseProxy`),M=Symbol(`Comlink.finalizer`),N=Symbol(`Comlink.thrown`),Ie=e=>typeof e==`object`&&!!e||typeof e==`function`,Le=new Map([[`proxy`,{canHandle:e=>Ie(e)&&e[Ne],serialize(e){let{port1:t,port2:n}=new MessageChannel;return Re(e,t),[n,[n]]},deserialize:e=>(e.start(),Be(e))}],[`throw`,{canHandle:e=>Ie(e)&&N in e,serialize({value:e}){let t;return t=e instanceof Error?{isError:!0,value:{message:e.message,name:e.name,stack:e.stack}}:{isError:!1,value:e},[t,[]]},deserialize(e){throw e.isError?Object.assign(Error(e.value.message),e.value):e.value}}]]);function Re(e,t=globalThis,n=[`*`]){t.addEventListener(`message`,(function r(i){if(!i||!i.data)return;if(!function(e,t){for(let n of e)if(t===n||n===`*`||n instanceof RegExp&&n.test(t))return!0;return!1}(n,i.origin))return void console.warn(`Invalid origin '${i.origin}' for comlink proxy`);let{id:a,type:o,path:s}=Object.assign({path:[]},i.data),c=(i.data.argumentList||[]).map(B),l;try{let t=s.slice(0,-1).reduce(((e,t)=>e[t]),e),n=s.reduce(((e,t)=>e[t]),e);switch(o){case`GET`:l=n;break;case`SET`:t[s.slice(-1)[0]]=B(i.data.value),l=!0;break;case`APPLY`:l=n.apply(t,c);break;case`CONSTRUCT`:l=R(new n(...c));break;case`ENDPOINT`:{let{port1:t,port2:n}=new MessageChannel;Re(e,n),l=function(e,t){return Ue.set(e,t),e}(t,[t])}break;case`RELEASE`:l=void 0;break;default:return}}catch(e){l={value:e,[N]:0}}Promise.resolve(l).catch((e=>({value:e,[N]:0}))).then((n=>{let[i,s]=z(n);t.postMessage(Object.assign(Object.assign({},i),{id:a}),s),o===`RELEASE`&&(t.removeEventListener(`message`,r),ze(t),M in e&&typeof e[M]==`function`&&e[M]())})).catch((e=>{let[n,r]=z({value:TypeError(`Unserializable return value`),[N]:0});t.postMessage(Object.assign(Object.assign({},n),{id:a}),r)}))})),t.start&&t.start()}function ze(e){(function(e){return e.constructor.name===`MessagePort`})(e)&&e.close()}function Be(e,t){return L(e,[],t)}function P(e){if(e)throw Error(`Proxy has been released and is not useable`)}function Ve(e){return V(e,{type:`RELEASE`}).then((()=>{ze(e)}))}var F=new WeakMap,I=`FinalizationRegistry`in globalThis&&new FinalizationRegistry((e=>{let t=(F.get(e)||0)-1;F.set(e,t),t===0&&Ve(e)}));function L(e,t=[],n=function(){}){let r=!1,i=new Proxy(n,{get(n,a){if(P(r),a===Fe)return()=>{(function(e){I&&I.unregister(e)})(i),Ve(e),r=!0};if(a===`then`){if(t.length===0)return{then:()=>i};let n=V(e,{type:`GET`,path:t.map((e=>e.toString()))}).then(B);return n.then.bind(n)}return L(e,[...t,a])},set(n,i,a){P(r);let[o,s]=z(a);return V(e,{type:`SET`,path:[...t,i].map((e=>e.toString())),value:o},s).then(B)},apply(n,i,a){P(r);let o=t[t.length-1];if(o===Pe)return V(e,{type:`ENDPOINT`}).then(B);if(o===`bind`)return L(e,t.slice(0,-1));let[s,c]=He(a);return V(e,{type:`APPLY`,path:t.map((e=>e.toString())),argumentList:s},c).then(B)},construct(n,i){P(r);let[a,o]=He(i);return V(e,{type:`CONSTRUCT`,path:t.map((e=>e.toString())),argumentList:a},o).then(B)}});return function(e,t){let n=(F.get(t)||0)+1;F.set(t,n),I&&I.register(e,t,e)}(i,e),i}function He(e){let t=e.map(z);return[t.map((e=>e[0])),(n=t.map((e=>e[1])),Array.prototype.concat.apply([],n))];var n}var Ue=new WeakMap;function R(e){return Object.assign(e,{[Ne]:!0})}function z(e){for(let[t,n]of Le)if(n.canHandle(e)){let[r,i]=n.serialize(e);return[{type:`HANDLER`,name:t,value:r},i]}return[{type:`RAW`,value:e},Ue.get(e)||[]]}function B(e){switch(e.type){case`HANDLER`:return Le.get(e.name).deserialize(e.value);case`RAW`:return e.value}}function V(e,t,n){return new Promise((r=>{let i=[,,,,].fill(0).map((()=>Math.floor(Math.random()*(2**53-1)).toString(16))).join(`-`);e.addEventListener(`message`,(function t(n){n.data&&n.data.id&&n.data.id===i&&(e.removeEventListener(`message`,t),r(n.data))})),e.start&&e.start(),e.postMessage(Object.assign({id:i},t),n)}))}var H=class{constructor(e,t,n,r,i){this._name=e,this._size=t,this._path=n,this._lastModified=r,this._archiveRef=i}get name(){return this._name}get size(){return this._size}get lastModified(){return this._lastModified}extract(){return this._archiveRef.extractSingleFile(this._path)}};function U(e){if(e instanceof File||e instanceof H||e===null)return e;let t={};for(let n of Object.keys(e))t[n]=U(e[n]);return t}function We(e,t=``){let n=[];for(let r of Object.keys(e))e[r]instanceof File||e[r]instanceof H||e[r]===null?n.push({file:e[r]||r,path:t}):n.push(...We(e[r],`${t}${r}/`));return n}function Ge(e,t){let n=t.split(`/`);n[n.length-1]===``&&n.pop();let r=e,i=null;for(let e of n)r[e]=r[e]||{},i=r,r=r[e];return[i,n[n.length-1]]}var Ke=class{constructor(e,t,n){this._content={},this._processed=0,this.file=e,this.client=t,this.worker=n}open(){return this._content={},this._processed=0,new Promise(((e,t)=>{this.client.open(this.file,R((()=>{e(this)})))}))}async close(){var e;(e=this.worker)==null||e.terminate(),this.worker=null,this.client=null,this.file=null}async hasEncryptedData(){return await this.client.hasEncryptedData()}async usePassword(e){await this.client.usePassword(e)}async setLocale(e){await this.client.setLocale(e)}async getFilesObject(){return this._processed>0?Promise.resolve().then((()=>this._content)):((await this.client.listFiles()).forEach((e=>{let[t,n]=Ge(this._content,e.path);e.type===`FILE`&&(t[n]=new H(e.fileName,e.size,e.path,e.lastModified,this))})),this._processed=1,U(this._content))}getFilesArray(){return this.getFilesObject().then((e=>We(e)))}async extractSingleFile(e){if(this.worker===null)throw Error(`Archive already closed`);let t=await this.client.extractSingleFile(e);return new File([t.fileData],t.fileName,{type:`application/octet-stream`,lastModified:t.lastModified/1e6})}async extractFiles(e=void 0){var t;return this._processed>1?Promise.resolve().then((()=>this._content)):((await this.client.extractFiles()).forEach((t=>{let[n,r]=Ge(this._content,t.path);t.type===`FILE`&&(n[r]=new File([t.fileData],t.fileName,{type:`application/octet-stream`}),e!==void 0&&setTimeout(e.bind(null,{file:n[r],path:t.path})))})),this._processed=2,(t=this.worker)==null||t.terminate(),U(this._content))}},qe,Je;(function(e){e.SEVEN_ZIP=`7zip`,e.AR=`ar`,e.ARBSD=`arbsd`,e.ARGNU=`argnu`,e.ARSVR4=`arsvr4`,e.BIN=`bin`,e.BSDTAR=`bsdtar`,e.CD9660=`cd9660`,e.CPIO=`cpio`,e.GNUTAR=`gnutar`,e.ISO=`iso`,e.ISO9660=`iso9660`,e.MTREE=`mtree`,e.MTREE_CLASSIC=`mtree-classic`,e.NEWC=`newc`,e.ODC=`odc`,e.OLDTAR=`oldtar`,e.PAX=`pax`,e.PAXR=`paxr`,e.POSIX=`posix`,e.PWB=`pwb`,e.RAW=`raw`,e.RPAX=`rpax`,e.SHAR=`shar`,e.SHARDUMP=`shardump`,e.USTAR=`ustar`,e.V7TAR=`v7tar`,e.V7=`v7`,e.WARC=`warc`,e.XAR=`xar`,e.ZIP=`zip`})(qe||={}),function(e){e.B64ENCODE=`b64encode`,e.BZIP2=`bzip2`,e.COMPRESS=`compress`,e.GRZIP=`grzip`,e.GZIP=`gzip`,e.LRZIP=`lrzip`,e.LZ4=`lz4`,e.LZIP=`lzip`,e.LZMA=`lzma`,e.LZOP=`lzop`,e.UUENCODE=`uuencode`,e.XZ=`xz`,e.ZSTD=`zstd`,e.NONE=`none`}(Je||={});var Ye=class e{static init(t=null){return e._options=t||{},e._options}static async open(t){let n=e.getWorker(e._options);return await new Ke(t,await e.getClient(n,e._options),n).open()}static async write({files:t,outputFileName:n,compression:r,format:i,passphrase:a=null}){let o=e.getWorker(e._options),s=await(await e.getClient(o,e._options)).writeArchive(t,r,i,a);return o.terminate(),new File([s],n,{type:`application/octet-stream`})}static getWorker(e){return e.getWorker?e.getWorker():new Worker(e.workerUrl||new URL(`/tracksy/pr-preview/pr-752/_astro/worker-bundle.Dx5mKZOL.js`,``+import.meta.url),{type:`module`})}static async getClient(e,t){let n=t.createClient?.call(t,e)||Be(e),{promise:r,resolve:i}=Promise.withResolvers(),a=await new n(R((()=>{i()})));return await r,a}};Ye._options={},Promise.withResolvers||(Promise.withResolvers=function(){var e,t,n=new this((function(n,r){e=n,t=r}));return{resolve:e,reject:t,promise:n}});var Xe=`/tracksy/pr-preview/pr-752/_astro/worker-bundle.Dx5mKZOL.js`;async function Ze(e){return Ye.init({workerUrl:Xe}),await Ye.open(e)}var Qe=[`__MACOSX`];function $e(e){return Qe.some(t=>e.startsWith(t))}function et(e){return e.name.toLowerCase().endsWith(`.zip`)}async function tt(e){let t=await(await Ze(e)).extractFiles(),n=Object.entries(t).filter(([e])=>!$e(e)).flatMap(([,e])=>e instanceof File?[e]:Object.values(e)).filter(e=>!$e(e.name)),r=[];for(let e of n)if(et(e)){let t=await tt(e);r.push(...t)}else r.push(e);return r}var W={UNSUPPORTED_CONTENT_TYPE:`One or more files have an unsupported content type`,NO_FILES_IN_ARCHIVE:`No files found in the archive`,NO_VALID_RECORDS:`No valid stream records found`,NO_FILE_TO_PROCESS:`No file to process`};function nt(e){let t=e instanceof Error?e.message:``;return t===W.UNSUPPORTED_CONTENT_TYPE?`Unsupported file type. Supported: ${A().join(`, `)}.`:t===W.NO_FILES_IN_ARCHIVE?`The ZIP archive is empty or unreadable.`:t===W.NO_VALID_RECORDS?`No streaming export recognized. Supported: ${A().join(`, `)}.`:t===W.NO_FILE_TO_PROCESS?`No file received. Try again.`:`Upload failed. Check the file and try again.`}function rt({onSuccess:e,onFail:t}){let n=e=>{if(Array.from(e).filter(e=>Oe(e)||Ae(e)).length!==e.length)throw Error(W.UNSUPPORTED_CONTENT_TYPE)},r=async e=>{let t=await tt(e);if(t.length===0)throw Error(W.NO_FILES_IN_ARCHIVE);return Me(t)};return{uploadFiles:async i=>{try{n(i),e(i.length===1&&Ae(i[0])?await r(i[0]):i)}catch(e){console.error(`Error while processing files:`,e),t(e)}}}}function it({handleValidatedFiles:e,onFail:t=()=>{}}){let{uploadFiles:n}=rt({onSuccess:t=>e(t),onFail:t}),r=async e=>{let t=e.target.files;t!==null&&(console.debug(`Uploaded files:`,Array.from(t)),await n(t))},i=async e=>{e.preventDefault();let t=e.dataTransfer.files;console.debug(`Dragged in files:`,Array.from(t)),await n(t)},a=e=>{e.preventDefault()},o=[...Ee,ke].join(`,`),s=A(),c=(0,j.jsxs)(j.Fragment,{children:[`Only `,(0,j.jsx)(`strong`,{children:s.join(`, `)}),` are accepted`]});return(0,j.jsx)(je,{handleDrop:i,handleDragOver:a,handleFileUpload:r,contentTypeAccepted:o,contentTypeAcceptedMessage:c})}var at=[[g,`select
    ts::date as stream_date,
    count(*)::double as stream_count,
    sum(ms_played)::double as ms_played
from \${table}
where ts is not null
group by ts::date
order by stream_date
`],[y,`select
    artist_name,
    min(year(ts::date))::integer as first_year
from \${table}
where
    artist_name is not null
    and ts is not null
group by artist_name
`],[h,`with ordered as (
    select
        ts,
        ms_played,
        lag(ts) over (order by ts) as prev_ts
    from \${table}
    where ts is not null
),

session_starts as (
    select
        ts,
        ms_played,
        case
            when
                prev_ts is null
                or date_diff('minute', prev_ts::timestamp, ts::timestamp) > 15
                then 1
            else 0
        end as is_new_session
    from ordered
),

session_ids as (
    select
        ts,
        ms_played,
        sum(is_new_session)
            over (order by ts rows unbounded preceding)
        as session_id
    from session_starts
)

select
    session_id,
    count(*)::double as track_count,
    sum(ms_played)::double as duration_ms,
    min(ts) as session_start,
    max(ts) as session_end
from session_ids
group by session_id
having count(*) > 1
order by session_start
`],[te,`select
    min(ts::datetime) as min_datetime,
    max(ts::datetime) as max_datetime
from \${table}
`]],ot=1+at.length;async function st(e,t=Intl.DateTimeFormat().resolvedOptions().timeZone,n){await e.query(`CREATE OR REPLACE TABLE ${_} AS SELECT * EXCLUDE (ts), (ts::TIMESTAMP AT TIME ZONE 'UTC' AT TIME ZONE '${t}') AS ts FROM ${v}`),n?.(`Computing statistics…`,Math.round(1/ot*100));for(let[t,[r,i]]of at.entries())await e.query(`CREATE OR REPLACE TABLE ${r} AS
${i.replaceAll("${table}",_)}`),n?.(`Computing statistics…`,Math.round((t+2)/ot*100))}var ct=`stg_file_`,lt={VARCHAR:`''`,BOOLEAN:`false`,DOUBLE:`'NaN'::DOUBLE`},G=e=>`"${e.replaceAll(`"`,`""`)}"`;async function K(e,t){return(await e.query(t)).toArray().map(e=>e.toJSON())}async function ut(e,t){let n=new Map;for(let[r,{table:i}]of t.entries()){let t=await K(e,`SELECT column_name, column_type FROM (DESCRIBE ${i})`),[a]=await K(e,`SELECT ${t.map(({column_name:e},t)=>`min(rowid) FILTER (WHERE ${G(String(e))} IS NOT NULL)::DOUBLE AS c${t}`).join(`, `)} FROM ${i}`);for(let[e,i]of t.entries()){let t=a[`c${e}`];if(t==null)continue;let o=String(i.column_name),s={name:o,type:String(i.column_type),firstValue:[r,Number(t),e]},c=n.get(o);(!c||dt(s.firstValue,c.firstValue)<0)&&n.set(o,s)}}return[...n.values()].sort((e,t)=>dt(e.firstValue,t.firstValue))}function dt(e,t){for(let[n,r]of e.entries())if(r!==t[n])return r-t[n];return 0}async function ft(e,t,n){let r=[];try{for(let[e,i]of t.entries()){n?.(e,i);let t=`${ct}${e}`,a=await i.provider.processFile(i.file,t);r.push({table:t,rowCount:a})}let i=r.filter(({rowCount:e})=>e>0),a=i.reduce((e,t)=>e+t.rowCount,0);if(a===0)return 0;let o=await ut(e,i),s=[];for(let{table:t}of i){let n=new Set((await K(e,`SELECT column_name FROM (DESCRIBE ${t})`)).map(({column_name:e})=>String(e))),r=o.map(({name:e,type:t})=>n.has(e)?`${G(e)}::${t}`:`${lt[t]??`NULL`}::${t}`);s.push(`INSERT INTO ${v} SELECT ${r.join(`, `)} FROM ${t}`)}await e.query(`BEGIN TRANSACTION`);try{await e.query(`DROP TABLE IF EXISTS ${v}`),await e.query(`CREATE TABLE ${v} (${o.map(({name:e,type:t})=>`${G(e)} ${t}`).join(`, `)})`);for(let t of s)await e.query(t);await e.query(`COMMIT`)}catch(t){throw await e.query(`ROLLBACK`).catch(e=>{console.error(`Rollback failed:`,e)}),t}return a}finally{for(let{table:t}of r)await e.query(`DROP TABLE IF EXISTS ${t}`)}}async function pt(e,t){if(e.length<1)throw console.error(`No file to process`),Error(`No file to process`);let n=Array.from(e).flatMap(e=>{let t=De(e);return t?[{file:e,provider:t}]:(console.warn(`File ${e.name} does not match any known provider. Skipping.`),[])});f.emit(`stream:import-started`,{fileCount:n.length});let{conn:r}=await m(),i=await ft(r,n,(e,{file:r,provider:i})=>{console.debug(`File ${r.name} is being processed.`),t?.(`Parsing records…`,Math.round(e/n.length*50)),console.debug(`File ${r.name} detected as ${i.displayName} format.`)});if(t?.(`Parsing records…`,50),i===0)throw console.error(`No valid stream records found`),Error(`No valid stream records found`);console.debug(`Table ${v} created with ${i} records.`),t?.(`Loading into database…`,70),await st(r,void 0,(e,n)=>t?.(`Computing statistics…`,70+Math.round(n*.3))),a()}function mt({stage:e,percent:t,showLabel:n=!0}){return(0,j.jsxs)(`div`,{className:`w-full max-w-sm mx-auto flex flex-col gap-2`,children:[n&&(0,j.jsx)(`p`,{className:`text-sm text-center text-gray-500 dark:text-slate-400`,children:e}),(0,j.jsx)(`div`,{role:`progressbar`,"aria-label":e,"aria-valuenow":t,"aria-valuemin":0,"aria-valuemax":100,className:`h-2 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden`,children:(0,j.jsx)(`div`,{className:`h-full rounded-full bg-gradient-brand transition-all duration-300 ease-out`,style:{width:`${t}%`}})})]})}function ht({label:e,tooltip:t,handleClick:n}){return(0,j.jsx)(`button`,{type:`button`,title:t,className:`px-4 py-2 rounded-lg bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-all duration-200`,onClick:n,children:(0,j.jsx)(`span`,{className:`whitespace-nowrap`,children:e})})}function gt({label:e,tooltip:t}){return(0,j.jsx)(`a`,{href:`https://github.com/Gudsfile/tracksy?tab=readme-ov-file#%EF%B8%8F-download-your-data`,title:t,target:`_blank`,rel:`noopener noreferrer`,className:`flex items-center justify-center px-4 py-2 rounded-lg bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-all duration-200`,children:(0,j.jsx)(`span`,{className:`whitespace-nowrap`,children:e})})}async function _t(e,t){t?.(`Fetching demo data…`,0);let n=await fetch(e.toString());if(!n.ok)throw Error(`Failed to fetch demo data: ${n.statusText}`);let r=await n.blob(),i=e.pathname.split(`/`).pop()||`streaming_data.json`,o=new File([r],i,{type:`application/json`});t?.(`Fetching demo data…`,25);let s=De(o);if(!s)throw Error(`No provider found for the demo data URL`);t?.(`Parsing records…`,25),f.emit(`stream:import-started`,{fileCount:1});let{conn:c}=await m();if(await ft(c,[{file:o,provider:s}])===0)throw Error(`No valid stream records found in demo data`);t?.(`Parsing records…`,50),t?.(`Loading into database…`,50),t?.(`Loading into database…`,70),await st(c,void 0,(e,n)=>t?.(`Computing statistics…`,70+Math.round(n*.3))),a()}function vt({onFail:e}={}){let[t,n]=(0,D.useState)(!1),[r,i]=(0,D.useState)(null),a=(0,D.useMemo)(()=>{let e=`https://huggingface.co/datasets/tracksy/synthetic-datasets/resolve/main/datasets/spotify/Streaming_History_Audio_2006_25000.json`;try{return new URL(e)}catch{console.warn(`Invalid PUBLIC_DEMO_JSON_URL environment variable:`,{url:e});return}},[]);return{isDemoReady:t,handleDemoButtonClick:async()=>{if(n(!1),i(null),a)try{await _t(a,(e,t)=>i({stage:e,percent:t})),n(!0)}catch(t){console.error(`Failed to load demo data:`,t),n(!1),e?.(t)}finally{i(null)}},demoJsonUrl:a,demoProgress:r}}function yt({initialDb:e=null}={}){let[t,n]=(0,D.useState)(e),[r,i]=(0,D.useState)(null),[a,o]=(0,D.useState)(null),[s,c]=(0,D.useState)(0);(0,D.useEffect)(()=>{if(e)return;let t=!0;return o(null),i(null),m(e=>{t&&i(e)}).then(e=>{t&&n(e)}).catch(e=>{t&&(console.error(`Failed to initialize DuckDB:`,e),o(e instanceof Error?e:Error(String(e))))}),()=>{t=!1}},[e,s]);let l=(0,D.useCallback)(()=>c(e=>e+1),[]);return{db:t,stage:r?.stage??null,percent:r?.percent??null,error:a,retry:l}}var q=112,bt=q*.62;function xt({still:e}){let t=[`absolute bottom-1 h-3 w-3/4 rounded-[50%] border-2`,`border-slate-300 dark:border-slate-600`,e?`hidden`:`animate-duck-ripple motion-reduce:hidden`].join(` `);return(0,j.jsxs)(`div`,{"aria-hidden":`true`,className:`relative flex items-end justify-center ${e?`opacity-60 grayscale`:``}`,style:{width:q,height:q},children:[(0,j.jsx)(`div`,{className:t}),(0,j.jsx)(`div`,{className:`${t} [animation-delay:1.2s]`}),(0,j.jsx)(`span`,{className:`relative leading-none ${e?``:`animate-duck-bob motion-reduce:animate-none`}`,style:{fontSize:bt},children:`🦆`})]})}function St({stage:e,percent:t=null,error:n=null,onRetry:r}){return(0,j.jsxs)(`div`,{className:`flex flex-col items-center justify-center gap-4 py-8 animate-fade-in motion-reduce:animate-none`,children:[(0,j.jsx)(xt,{still:n!==null}),n?(0,j.jsxs)(`div`,{role:`alert`,className:`flex flex-col items-center gap-3 text-center`,children:[(0,j.jsx)(`p`,{className:`text-gray-700 dark:text-slate-300`,children:`The database engine failed to start.`}),r&&(0,j.jsx)(`button`,{type:`button`,onClick:r,className:`rounded-lg bg-gradient-brand px-4 py-2 text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple`,children:`Retry`}),n.message&&(0,j.jsxs)(`details`,{className:`max-w-md text-sm text-gray-500 dark:text-slate-400`,children:[(0,j.jsx)(`summary`,{className:`cursor-pointer`,children:`Details`}),(0,j.jsx)(`p`,{className:`mt-1 font-mono break-words text-left`,children:n.message})]})]}):(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`p`,{role:`status`,className:`text-gray-600 dark:text-slate-300`,children:e}),t!==null&&(0,j.jsx)(mt,{stage:e,percent:t,showLabel:!1})]})]})}var Ct=`with artist_streams as (
    select
        artist_name as artist,
        count(*) as stream_count
    from \${table}
    where
        artist_name is not null
        and \${year_condition}
    group by artist_name
),

ranked_artists as (
    select
        artist,
        stream_count,
        row_number() over (order by stream_count desc) as rank
    from artist_streams
),

totals as (
    select
        sum(stream_count) as total,
        sum(stream_count) filter (where rank <= 5) as top5,
        sum(stream_count) filter (where rank <= 10) as top10,
        sum(stream_count) filter (where rank <= 20) as top20
    from ranked_artists
)

select
    coalesce(top5::double / nullif(total, 0) * 100, 0) as top5_pct,
    coalesce(top10::double / nullif(total, 0) * 100, 0) as top10_pct,
    coalesce(top20::double / nullif(total, 0) * 100, 0) as top20_pct
from totals
`;function wt(e){let t=b(e);return Ct.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Tt=({data:t,isLoading:n})=>(0,j.jsx)(e,{title:`Focus Mode`,emoji:`🎯`,isLoading:n,question:`Is my listening concentrated on just a few artists?`,children:t?.top5_pct?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400 mb-4`,children:`Share of listening time for your top artists`}),(0,j.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:[{label:`Top 5`,value:t.top5_pct},{label:`Top 10`,value:t.top10_pct},{label:`Top 20`,value:t.top20_pct}].map(e=>(0,j.jsx)(`li`,{role:`listitem`,children:(0,j.jsx)(T,{label:e.label,value:`${e.value.toFixed(1)}%`,valueColor:`text-brand-blue`,pct:e.value,barColor:`bg-brand-blue`})},e.label))})]}):(0,j.jsx)(i,{})});function Et({year:e}){let{data:t,isLoading:n}=x({query:wt(e),year:e});return(0,j.jsx)(Tt,{data:t,isLoading:n})}var Dt=`select
    count(*) filter (
        where hour(ts::timestamp) >= 6 and hour(ts::timestamp) < 12
    )::double as morning,
    count(*) filter (
        where hour(ts::timestamp) >= 12 and hour(ts::timestamp) < 18
    )::double as afternoon,
    count(*) filter (
        where hour(ts::timestamp) >= 18 and hour(ts::timestamp) < 22
    )::double as evening,
    count(*) filter (
        where hour(ts::timestamp) >= 22 or hour(ts::timestamp) < 6
    )::double as night,
    count(*)::double as total
from \${table}
where \${year_condition}
`;function Ot(e){let t=b(e);return Dt.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var kt=({data:t,isLoading:n})=>{let r=t?[{label:`Morning`,value:t.morning,emoji:`🥣`,time:`6‑11h`},{label:`Afternoon`,value:t.afternoon,emoji:`🧃`,time:`12‑17h`},{label:`Evening`,value:t.evening,emoji:`🫒`,time:`18‑21h`},{label:`Night`,value:t.night,emoji:`🫐`,time:`22‑5h`}]:[],a=t?.total??0,o=e=>a?e/a*100:0,s=r.length?r.reduce((e,t)=>e.value>t.value?e:t):null;return(0,j.jsx)(e,{title:`Daily Vibes`,emoji:`⏰`,isLoading:n,question:`What time of day do I listen the most?`,children:t?.total?(0,j.jsxs)(j.Fragment,{children:[s&&(0,j.jsx)(C,{label:s.label,sublabel:`${s.value?.toLocaleString()} streams`,emoji:s.emoji}),(0,j.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:r.map(e=>(0,j.jsx)(`li`,{role:`listitem`,children:(0,j.jsx)(T,{label:`${e.label} (${e.time})`,value:`${o(e.value).toFixed(1)}%`,pct:o(e.value),barColor:`bg-brand-purple`})},e.label))})]}):(0,j.jsx)(i,{})})};function At({year:e}){let{data:t,isLoading:n}=x({query:Ot(e),year:e});return(0,j.jsx)(kt,{data:t,isLoading:n})}var jt=`with
max_date as (
    select min(ts) as max_date
    from (
        select max(ts::date) as ts
        from \${table}
        union
        (select '\${ year}-12-31'::date as ts)
    )
),

selected_tracks as (
    select *
    from \${table}
    where \${year_condition}
),

date_range as (
    select count(*) as total_days
    from
        generate_series(
            '\${ year}-01-01'::date,
            (select max_date from max_date),
            interval 1 day
        ) as t (d)
),

listening_days_count as (
    select count(distinct ts::date) as days_with_streams
    from selected_tracks
),

listening_days as (
    (select distinct ts::date as stream_date from selected_tracks)
    union
    (select '\${ year}-01-01'::date - 1 as stream_date)
    union
    (select max_date + 1 as stream_date from max_date)
),

gaps as (
    select
        date_diff(
            'day',
            lag(stream_date) over (order by stream_date),
            stream_date
        ) - 1 as gap
    from listening_days
),

max_gap as (
    select max(gap) as longest_pause_days
    from gaps
)

select
    listening_days_count.days_with_streams::double as days_with_streams,
    date_range.total_days::double as total_days,
    coalesce(max_gap.longest_pause_days, 0)::double as longest_pause_days
from listening_days_count, date_range, max_gap
`;function Mt(e){let t=b(e),n=jt.replaceAll("${table}",_).replaceAll("${year_condition}",t);return n=e===void 0?n.replaceAll("'${ year}-12-31'::date",`(select max(ts::date) from ${_})`).replaceAll("'${ year}-01-01'::date",`(select min(ts::date) from ${_})`):n.replaceAll("${ year}",String(e))}function Nt(e){return e>=80?{label:`Constant`,color:`text-green-600 dark:text-green-400`,strokeColor:`stroke-green-500`,emoji:`🔥`}:e>=40?{label:`Regular`,color:`text-yellow-600 dark:text-yellow-400`,strokeColor:`stroke-yellow-500`,emoji:`✨`}:{label:`Occasional`,color:`text-gray-600 dark:text-gray-400`,strokeColor:`stroke-gray-500`,emoji:`🌙`}}var Pt=({data:t,isLoading:n})=>{let r=t?.days_with_streams??0,a=t?.total_days??1,o=t?.longest_pause_days??0,s=r/a*100,{label:c,color:l,strokeColor:u,emoji:d}=Nt(s),f=2*Math.PI*55,p=f-s/100*f;return(0,j.jsx)(e,{title:`Consistency Meter`,emoji:`⏳`,className:`flex flex-col h-full relative`,isLoading:n,question:`Do I listen to music regularly?`,children:t?.days_with_streams?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:c,sublabel:`${r} / ${a} days`,emoji:d}),(0,j.jsx)(`div`,{className:`flex-1 flex items-center justify-center mb-4`,children:(0,j.jsxs)(`div`,{className:`relative`,children:[(0,j.jsxs)(`svg`,{width:120,height:120,className:`transform -rotate-90`,children:[(0,j.jsx)(`circle`,{cx:60,cy:60,r:55,fill:`none`,stroke:`currentColor`,strokeWidth:10,className:`text-gray-200 dark:text-gray-700`}),(0,j.jsx)(`circle`,{cx:60,cy:60,r:55,fill:`none`,strokeWidth:10,strokeDasharray:f,strokeDashoffset:p,strokeLinecap:`round`,className:`${u} transition-all duration-500`})]}),(0,j.jsxs)(`div`,{className:`absolute inset-0 flex flex-col items-center justify-center`,children:[(0,j.jsx)(`div`,{className:`text-2xl mb-1`,children:d}),(0,j.jsxs)(`div`,{className:`text-xl font-bold ${l}`,children:[s.toFixed(0),`%`]})]})]})}),(0,j.jsxs)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:[`Longest pause:`,` `,(0,j.jsxs)(`span`,{className:`font-medium text-gray-700 dark:text-gray-300`,children:[o,`d`]})]})]}):(0,j.jsx)(i,{})})};function Ft({year:e}){let{data:t,isLoading:n}=x({query:Mt(e),year:e});return(0,j.jsx)(Pt,{data:t,isLoading:n})}var It=`select
    sum(
        case when month(ts::date) in (12, 1, 2) then 1 else 0 end
    )::double as winter,
    sum(
        case when month(ts::date) in (3, 4, 5) then 1 else 0 end
    )::double as spring,
    sum(
        case when month(ts::date) in (6, 7, 8) then 1 else 0 end
    )::double as summer,
    sum(
        case when month(ts::date) in (9, 10, 11) then 1 else 0 end
    )::double as fall,
    count(*)::double as total
from \${table}
where \${year_condition}
`;function Lt(e){let t=b(e);return It.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Rt=({data:t,isLoading:n})=>{let r=t?.total??0,a=e=>r?e/r*100:0,o=[{name:`Winter`,value:t?.winter??0,color:`bg-blue-400`,emoji:`❄️`},{name:`Spring`,value:t?.spring??0,color:`bg-green-400`,emoji:`🌸`},{name:`Summer`,value:t?.summer??0,color:`bg-yellow-400`,emoji:`☀️`},{name:`Fall`,value:t?.fall??0,color:`bg-orange-400`,emoji:`🍂`}],s=o.reduce((e,t)=>e.value>t.value?e:t);return(0,j.jsx)(e,{title:`Seasonal Mood`,emoji:`🌺`,isLoading:n,question:`Which season do I listen the most?`,children:t?.total?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:s.name,sublabel:`${s.value?.toLocaleString()} streams`,emoji:s.emoji}),(0,j.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:o.map(e=>(0,j.jsx)(`li`,{role:`listitem`,children:(0,j.jsx)(T,{label:e.name,value:`${a(e.value).toFixed(1)}%`,valueColor:`text-gray-600 dark:text-gray-400`,pct:a(e.value),barColor:e.color})},e.name))})]}):(0,j.jsx)(i,{})})};function zt({year:e}){let{data:t,isLoading:n}=x({query:Lt(e),year:e});return(0,j.jsx)(Rt,{data:t,isLoading:n})}var Bt=`select
    year(ts::date)::integer as stream_year,
    count(*)::double as stream_count,
    sum(ms_played)::double as ms_played
from \${table}
group by year(ts::date)
order by year(ts::date)
`;function Vt(){return Bt.replaceAll("${table}",_)}var Ht=({data:t,year:n,isLoading:r})=>{let[a,s]=(0,D.useState)(null),l=t?.length?Math.max(...t.map(e=>e.stream_count)):0,u=t?.find(e=>e.stream_year===n),d=t?.reduce((e,t)=>e+t.stream_count,0)??0,f=t?.reduce((e,t)=>e+t.ms_played,0)??0,p=t?.length?Math.min(...t.map(e=>e.stream_year)):0;return(0,j.jsxs)(e,{title:`Soundtrack Growth`,emoji:`📈`,className:`flex flex-col justify-between h-full`,isLoading:r,question:`How has my listening evolved over the years?`,children:[t?.length?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`div`,{className:`flex items-end gap-1 h-24 mt-4 mb-2`,onMouseLeave:()=>s(null),children:t.map(e=>{let t=e.stream_count/l*100;return(0,j.jsx)(`div`,{className:`flex-1 bg-brand-blue dark:bg-brand-blue rounded-t relative`,style:{height:`${t}%`},onMouseEnter:t=>{let n=t.currentTarget.getBoundingClientRect();s({x:n.left+n.width/2,y:n.top,year:e.stream_year,count:e.stream_count,ms_played:e.ms_played})},children:(0,j.jsx)(`div`,{className:`absolute bottom-0 left-0 right-0 bg-brand-blue rounded-t transition-all duration-300 ${e.stream_year===n?`bg-brand-purple`:``}`,style:{height:`100%`}})},e.stream_year)})}),(0,j.jsxs)(`div`,{className:`flex justify-between text-xs text-gray-600 dark:text-gray-400 px-1`,children:[(0,j.jsx)(`span`,{children:p}),(0,j.jsx)(`span`,{children:Math.max(...t.map(e=>e.stream_year))})]}),(0,j.jsxs)(`ul`,{className:`mt-4 pt-4 border-t border-gray-100 dark:border-gray-700`,role:`list`,children:[(0,j.jsxs)(`li`,{className:`flex justify-between items-center`,role:`listitem`,children:[(0,j.jsx)(`span`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:`Total streams`}),(0,j.jsx)(`span`,{className:`font-bold`,children:d.toLocaleString()})]}),u&&(0,j.jsxs)(`li`,{className:`flex justify-between items-center mt-1`,role:`listitem`,children:[(0,j.jsx)(`span`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:`This year`}),(0,j.jsx)(`span`,{className:`font-bold text-brand-purple dark:text-brand-purple`,children:u.stream_count.toLocaleString()})]})]})]}):(0,j.jsx)(i,{}),a&&(0,j.jsx)(o,{x:a.x,y:a.y,title:String(a.year),rows:[`${a.count.toLocaleString()} streams`,c(a.ms_played)],secondaryRows:[`${d.toLocaleString()} total streams`,`${c(f)} total listening`]})]})};function Ut({year:e}){let{data:t,isLoading:n}=S({query:Vt(),year:e});return(0,j.jsx)(Ht,{data:t,year:e,isLoading:n})}var Wt=`with artist_first_listen as (
    select
        artist_name,
        min(year(ts::date)) as first_year
    from \${table}
    where artist_name is not null
    group by artist_name
),

streams_classified as (
    select
        artist_name as artist,
        case
            when artist_first_listen.first_year = \${year_for_new} then 'new'
            else 'old'
        end as category
    from \${table}
    inner join artist_first_listen using (artist_name)
    where
        \${year_condition}
        and artist_name is not null
)

select
    count(*) filter (where category = 'new')::double as new_artists_streams,
    count(*) filter (where category = 'old')::double as old_artists_streams,
    count(
        distinct case when category = 'new' then artist end
    )::double as new_artists_count,
    count(*)::double as total
from streams_classified
`;function Gt(e){let t=b(e),n=ne(e);return Wt.replaceAll("${table}",_).replaceAll("${year_condition}",t).replaceAll("${year_for_new}",n)}function Kt(){return`SELECT count(distinct artist_name)::int as total_artists FROM ${_} WHERE artist_name IS NOT NULL`}var qt=({data:t,isLoading:n,year:r,totalArtists:a})=>{if(r===void 0)return(0,j.jsxs)(e,{title:`Fresh vs Familiar`,emoji:`🆕`,isLoading:n,question:`Do I listen more to new or familiar artists?`,children:[(0,j.jsx)(`p`,{className:`text-sm text-gray-400 dark:text-gray-500 italic text-center py-6`,children:`Select a year to see your Fresh vs Familiar split`}),a!==void 0&&(0,j.jsxs)(l,{children:[a.toLocaleString(),` artists discovered all time`]})]});let o=t?.total?t.new_artists_streams/t.total*100:0,s=t?.total?t.old_artists_streams/t.total*100:0,c=s>o?`Comfort Listener`:s<o?`Trend Hunter`:`Balanced Taste`;return(0,j.jsx)(e,{title:`Fresh vs Familiar`,emoji:`🆕`,isLoading:n,question:`Do I listen more to new or familiar artists?`,children:t?.total?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:c}),(0,j.jsx)(`div`,{className:`flex items-center gap-4 mb-4 text-xs text-gray-600 dark:text-gray-400`,children:(0,j.jsxs)(`div`,{role:`list`,className:`flex-1 text-center contents`,children:[(0,j.jsxs)(`div`,{role:`listitem`,className:`flex-1 text-center`,children:[(0,j.jsxs)(`div`,{className:`text-2xl font-bold text-brand-purple`,children:[o.toFixed(0),`%`]}),(0,j.jsx)(`div`,{children:`Fresh`})]}),(0,j.jsx)(`div`,{className:`text-2xl`,role:`separator`,children:`|`}),(0,j.jsxs)(`div`,{role:`listitem`,className:`flex-1 text-center`,children:[(0,j.jsxs)(`div`,{className:`text-2xl font-bold text-brand-blue`,children:[s.toFixed(0),`%`]}),(0,j.jsx)(`div`,{children:`Familiar`})]})]})}),(0,j.jsxs)(`div`,{className:`w-full bg-gray-200 dark:bg-slate-700/50 rounded-full h-3 mb-3 overflow-hidden flex`,children:[(0,j.jsx)(`div`,{className:`bg-brand-purple h-full`,style:{width:`${o}%`}}),(0,j.jsx)(`div`,{className:`bg-brand-blue h-full`,style:{width:`${s}%`}})]}),(0,j.jsxs)(l,{children:[t.new_artists_count.toLocaleString(),` new artists discovered this year!`]})]}):(0,j.jsx)(i,{})})};function Jt({year:e}){let{data:t,isLoading:n}=x({query:Gt(e),year:e});return(0,j.jsx)(qt,{data:t,isLoading:n,year:e})}function Yt(){let{data:e,isLoading:t}=x({query:Kt()});return(0,j.jsx)(qt,{data:void 0,isLoading:t,year:void 0,totalArtists:e?.total_artists})}function Xt({year:e}){return e===void 0?(0,j.jsx)(Yt,{}):(0,j.jsx)(Jt,{year:e})}var Zt=`select
    count(*) filter (
        where reason_end = 'trackdone'
    )::double as complete_listens,
    count(*) filter (
        where reason_end in ('fwdbtn', 'click-row', 'clickrow')
    )::double as skipped_listens
from \${table}
where \${year_condition}
`;function Qt(e){let t=b(e);return Zt.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var $t=({data:t,isLoading:n})=>{let r=t?.complete_listens??0,a=t?.skipped_listens??0,o=t?r/(r+a)*100:0,{classification:s,emoji:c,message:u}=le(o);return(0,j.jsx)(e,{title:`Skip Mood`,emoji:`⏭️`,isLoading:n,question:`Do I skip tracks often?`,children:t?.complete_listens?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:s,sublabel:`${o.toFixed(1)}% are full listens`,emoji:c}),(0,j.jsx)(ue,{pct:o,color:`bg-green-500`}),(0,j.jsxs)(`ul`,{className:`flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-3`,role:`list`,children:[(0,j.jsxs)(`li`,{role:`listitem`,children:[`Skipped (`,a.toLocaleString(),`)`]}),(0,j.jsxs)(`li`,{role:`listitem`,children:[`Completed (`,r.toLocaleString(),`)`]})]}),(0,j.jsx)(l,{children:u})]}):(0,j.jsx)(i,{})})};function en({year:e}){let{data:t,isLoading:n}=x({query:Qt(e),year:e});return(0,j.jsx)($t,{data:t,isLoading:n})}var tn=`with ordered_streams as (
    select
        track_uri,
        track_name,
        ts,
        lag(track_uri) over (order by ts) as prev_track
    from \${table}
    where
        track_uri is not null
        and \${year_condition}
),

repeat_groups as (
    select
        track_uri,
        track_name,
        ts,
        case when track_uri = prev_track then 0 else 1 end as is_new_group
    from ordered_streams
),

group_ids as (
    select
        *,
        sum(is_new_group) over (order by ts) as group_id
    from repeat_groups
),

group_sizes as (
    select
        group_id,
        track_uri,
        track_name,
        count(*) as repeat_count
    from group_ids
    group by group_id, track_uri, track_name
    having count(*) > 1
)

select
    count(*)::double as total_repeat_sequences,
    coalesce(max(repeat_count)::double, 0) as max_consecutive,
    coalesce(
        (
            select track_name
            from group_sizes
            order by repeat_count desc, track_name asc
            limit 1
        ),
        ''
    ) as most_repeated_track,
    coalesce(avg(repeat_count)::double, 0) as avg_repeat_length
from group_sizes
`;function nn(e){let t=b(e);return tn.replaceAll("${table}",_).replaceAll("${year_condition}",t)}function rn(e){return e>50?{classification:`Obsessive`,emoji:`🔥`}:e<10?{classification:`Variated`,emoji:`🔀`}:{classification:`Moderate`,emoji:`🔁`}}var an=({data:t,isLoading:n})=>{let{total_repeat_sequences:r=0,max_consecutive:a=0,most_repeated_track:o=``,avg_repeat_length:s=0}=t??{},{classification:c,emoji:l}=rn(r);return(0,j.jsx)(e,{title:`Replay Style`,emoji:`🔁`,isLoading:n,question:`Do I replay the same tracks over and over?`,children:t?.total_repeat_sequences?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:c,sublabel:`${r} repeated sequences`,emoji:l}),(0,j.jsxs)(`div`,{className:`space-y-3`,children:[(0,j.jsxs)(`div`,{className:`bg-gray-200 dark:bg-slate-700/50 p-3 rounded-lg`,children:[(0,j.jsx)(`div`,{className:`text-xs text-gray-600 dark:text-gray-400 mb-1`,children:`Repeat Record`}),(0,j.jsxs)(`div`,{className:`font-medium text-brand-purple dark:text-brand-purple line-clamp-1`,children:[`"`,o,`"`]}),(0,j.jsxs)(`div`,{className:`text-sm font-bold mt-1`,children:[a,` times in a row 🎸`]})]}),(0,j.jsx)(`ul`,{className:`mb-1`,role:`list`,children:(0,j.jsxs)(`li`,{className:`flex justify-between items-center text-sm`,role:`listitem`,children:[(0,j.jsx)(`span`,{className:`text-gray-600 dark:text-gray-400`,children:`Repeat average`}),(0,j.jsxs)(`span`,{className:`font-bold`,children:[s.toFixed(1),` times`]})]})})]})]}):(0,j.jsx)(i,{})})};function on({year:e}){let{data:t,isLoading:n}=x({query:nn(e),year:e});return(0,j.jsx)(an,{data:t,isLoading:n})}var sn=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 6 and hour(ts::datetime) < 12)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,cn=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 12 and hour(ts::datetime) < 18)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,ln=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 18 and hour(ts::datetime) < 24)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,un=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    hour(ts::datetime) < 6
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,dn=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (
        dayofweek(ts::date) in (0, 6)
        or (dayofweek(ts::date) = 5 and hour(ts::datetime) >= 18)
    )
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,fn=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

recent_artists as (
    select
        t.artist_name as artist,
        min(t.ts::date) as last_listen
    from \${table} as t, recent_date
    where
        t.ts::date >= recent_date.max_date - interval 90 day
        and t.artist_name is not null
    group by t.artist_name
),

threshold as (
    select approx_quantile(total_streams, 0.5) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

previous_listens as (
    select
        t.artist_name as artist,
        max(t.ts::date) as previous_listen
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date < recent_date.max_date - interval 90 day
        and t.artist_name in (select artist from recent_artists)
    group by t.artist_name
    having count(*) > (select limit_streams from threshold)
),

artist_gaps as (
    select
        artist,
        date_diff(
            'day', previous_listens.previous_listen, recent_artists.last_listen
        ) as gap
    from recent_artists
    inner join previous_listens using (artist)
    order by gap desc
    limit 20
)

select
    artist as entity,
    gap::integer as metric
from artist_gaps
USING SAMPLE 1
`,pn=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

recent_artists as (
    select distinct t.artist_name as artist
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date >= recent_date.max_date - interval 90 day
),

forgotten as (
    select
        t.artist_name as artist,
        t.ts::date as listen_date
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date < recent_date.max_date - interval 90 day
        and t.artist_name not in (select artist from recent_artists)
),

counts as (
    select
        artist,
        count(*) as total_streams
    from forgotten
    group by artist
),

threshold as (
    select approx_quantile(total_streams, 0.995) as limit_streams
    from counts
),

artist_stats as (
    select
        artist,
        count(*) as total_streams,
        max(listen_date) as last_listen
    from forgotten
    group by artist
    having count(*) >= (select limit_streams from threshold)
    order by max(listen_date)
    limit 20
)

select
    artist as entity,
    date_diff(
        'day', last_listen, (select max_date from recent_date)
    )::integer as metric
from artist_stats
USING SAMPLE 1
`,mn=`with
threshold as (
    select approx_quantile(total_streams, 0.995) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

artist_counts as (
    select
        artist_name,
        count(*) filter (where reason_end = 'trackdone') as completed_count,
        count(*) as total_events
    from \${table}
    where artist_name is not null
    group by artist_name
    having count(*) >= (select limit_streams from threshold)
),

artist_loyalty as (
    select
        artist_name,
        total_events,
        completed_count::double precision
        / nullif(total_events, 0) as loyalty_ratio
    from artist_counts
)

select
    artist_name as entity,
    (loyalty_ratio * 100)::integer as metric
from artist_loyalty
order by metric desc
limit 1
`,hn=`select
    artist_name as entity,
    count(distinct strftime(ts::date, '%Y-%m'))::integer as metric
from \${table}
where artist_name is not null
group by artist_name
order by metric desc
limit 1
`,gn=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

threshold as (
    select approx_quantile(total_streams, 0.99) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

recent_artists as (
    select distinct t.artist_name as artist
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date >= recent_date.max_date - interval 90 day
),

artist_years as (
    select
        artist_name,
        min(year(ts::date)) as first_year
    from \${table}
    where
        artist_name in (select artist from recent_artists)
    group by artist_name
    having count(*) >= (select limit_streams from threshold)
    order by first_year
    limit 20
)

select
    artist_years.artist_name as entity,
    year(recent_date.max_date) - artist_years.first_year as metric
from artist_years, recent_date
USING SAMPLE 1
`,_n=`select
    artist_name as entity,
    min(year(ts::date))::integer as metric
from \${table}
where artist_name is not null
group by artist_name
order by metric asc
limit 1
`,vn=`with
track_streams as (
    select
        artist_name,
        track_name,
        count(*) as track_count,
        sum(count(*)) over (partition by artist_name) as total_streams
    from \${table}
    where
        artist_name is not null
        and track_name is not null
    group by artist_name, track_name
),

track_stats as (
    select
        artist_name,
        track_name,
        cast(
            (
                cast(track_count as double)
                / cast(total_streams as double)
                * 100
            ) as int
        ) as percentage
    from track_streams
    order by percentage desc, total_streams desc
    limit 20
)

select
    track_name as entity,
    percentage as metric,
    artist_name as context_suffix
from track_stats
USING SAMPLE 1
`,yn=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
)

select
    t.track_name as entity,
    count(*)::integer as metric
from \${table} as t, recent_date
where
    t.ts::date >= recent_date.max_date - interval 30 day
    and t.track_name is not null
group by t.track_name
order by metric desc
limit 1
`,bn=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

artist_first_listen as (
    select
        artist_name,
        min(ts::date) as first_listen
    from \${table}
    where artist_name is not null
    group by artist_name
)

select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
inner join artist_first_listen using (artist_name)
where
    artist_first_listen.first_listen
    >= (select max_date - interval 90 day from recent_date)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,xn=`with
ordered_streams as (
    select
        artist_name,
        ts,
        lag(artist_name) over (order by ts) as prev_artist
    from \${table}
    where artist_name is not null
),

group_ids as (
    select
        artist_name,
        ts,
        sum(case when artist_name = prev_artist then 0 else 1 end)
            over (order by ts)
        as group_id
    from ordered_streams
),

group_sizes as (
    select
        artist_name,
        count(*) as stream_count,
        min(ts::date) as listen_date
    from group_ids
    group by group_id, artist_name
)

select
    artist_name as entity,
    stream_count::integer as metric,
    listen_date::text as context_suffix
from group_sizes
order by stream_count desc
limit 1
`,Sn=`select
    track_name as entity,
    artist_name as parent_entity
from \${table}
where track_name is not null
USING SAMPLE 1
`,Cn=`with max_date as (
    select max(ts::date) as last_date
    from \${table}
),

sunday_album_listening as (
    select
        t.album_name,
        t.artist_name,
        sum(t.ms_played) as total_ms_played
    from \${table} as t, max_date
    where
        (
            dayofweek(t.ts::date) = 0
            or (dayofweek(t.ts::date) = 1 and hour(t.ts::datetime) <= 4)
        )
        and t.ts::date >= (max_date.last_date - interval 1 YEARS)
    group by t.album_name, t.artist_name
    having count(distinct t.track_name) >= 7
    order by total_ms_played desc
    limit 1
)

select
    album_name as entity,
    artist_name as parent_entity
from sunday_album_listening
`,J=e=>e.replaceAll("${table}",_),Y=[{fact_type:`morning_favorite`,title:`🌅 Musical Breakfast`,emoji:`🥐`,unit:`streams`,context:`between 6am and 12pm`,sql:J(sn)},{fact_type:`afternoon_favorite`,title:`🏞️ Afternoon Boost`,emoji:`⚡️`,unit:`streams`,context:`between 12pm and 6pm`,sql:J(cn)},{fact_type:`evening_favorite`,title:`🌆 Calm Return`,emoji:`🛋️`,unit:`streams`,context:`between 6pm and 0am`,sql:J(ln)},{fact_type:`night_favorite`,title:`🌌 Musical Insomnia`,emoji:`💤`,unit:`streams`,context:`between 0am and 6am`,sql:J(un)},{fact_type:`weekend_favorite`,title:`🧉 Weekend Vibes`,emoji:`🕺`,unit:`streams`,context:`on weekends`,sql:J(dn)},{fact_type:`nostalgic_return`,title:`📻 Signal Found`,emoji:`🛰️`,unit:`days`,context:`later, it's back`,sql:J(fn)},{fact_type:`forgotten_artist`,title:`🥀 Fading Away`,emoji:`🌫️`,unit:`days`,context:`off your radar`,sql:J(pn)},{fact_type:`absolute_loyalty`,title:`💎 Absolute Loyalty`,emoji:`💍`,unit:`%`,context:`of your plays went all the way`,sql:J(mn)},{fact_type:`subscribed_artist`,title:`🎟️ Monthly Subscription`,emoji:`📬`,unit:`months`,context:`in your rotation`,sql:J(hn)},{fact_type:`musical_anniversary`,title:`🎉 Musical Anniversary`,emoji:`🎂`,unit:`years`,context:`strong`,sql:J(gn)},{fact_type:`first_artist`,title:`1️⃣ The Very First`,emoji:`🦖`,unit:void 0,context:`still in your rotation today?`,sql:J(_n)},{fact_type:`one_hit_wonder`,title:`⭐ One Hit Wonder`,emoji:`📼`,unit:`%`,context:`of your streams of`,sql:J(vn)},{fact_type:`current_obsession`,title:`🔁 Current Obsession`,emoji:`🎯`,unit:`streams`,context:`in the last 30 days`,sql:J(yn)},{fact_type:`recent_discovery`,title:`🔍 Recent Discovery`,emoji:`✨`,unit:`streams`,context:`discovered in the last 3 months`,sql:J(bn)},{fact_type:`marathon`,title:`🏃 Marathon`,emoji:`☄️`,unit:`streams in a row`,context:`one uninterrupted run on`,sql:J(xn)},{fact_type:`track_proposition`,title:`▶️ Up Next`,emoji:`🔮`,unit:void 0,context:`your next listen is already waiting`,sql:J(Sn)},{fact_type:`cozy_album`,title:`💿 Cozy Album`,emoji:`☁️`,unit:void 0,context:`the album that wraps your Sundays in musical coziness`,sql:J(Cn)}],wn=()=>(0,j.jsx)(`p`,{className:`text-lg text-gray-600 dark:text-gray-300 italic`,children:`Not enough data for this fun fact — keep listening!`}),Tn=({fact:e,error:t,isLoading:n})=>{if(n&&!e?.entity)return(0,j.jsxs)(`div`,{className:`space-y-2 animate-pulse`,children:[(0,j.jsx)(`div`,{className:`h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4`}),(0,j.jsx)(`div`,{className:`h-3 bg-gray-200 dark:bg-slate-700 rounded w-full`}),(0,j.jsx)(`div`,{className:`h-3 bg-gray-200 dark:bg-slate-700 rounded w-5/6`})]});if(t)return(0,j.jsx)(`div`,{className:`text-lg text-gray-600 dark:text-gray-300`,children:`Something went wrong while loading fun facts`});if(!e?.entity)return(0,j.jsx)(wn,{});let{entity:r,parent_entity:i,metric:a,unit:o,context:s}=e;return(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`div`,{className:`text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1 break-words text-balance`,children:r}),i&&(0,j.jsx)(`div`,{className:`text-base text-gray-500 dark:text-gray-400 mb-1`,children:i}),a!==void 0&&(0,j.jsxs)(`div`,{className:`text-lg text-gray-600 dark:text-gray-300`,children:[(0,j.jsxs)(`span`,{className:`font-bold text-blue-600 dark:text-blue-400`,children:[a.toLocaleString(),o===`%`?o:``]}),o&&o!==`%`&&` ${o}`]}),s&&(0,j.jsx)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400 mt-1 italic`,children:s})]})},En=({fact:e,error:t,onRefresh:n,isLoading:r})=>(0,j.jsxs)(`div`,{className:`col-span-1 md:col-span-2 lg:col-span-3 p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-slate-900 rounded-2xl shadow border border-purple-100 dark:border-gray-700 relative overflow-hidden group transition-all duration-300 shadow-glass hover:shadow-glass-lg hover:scale-[1.01] animate-fade-in`,children:[(0,j.jsx)(`div`,{className:`absolute top-0 right-0 p-4 transition-opacity`,children:(0,j.jsx)(`button`,{onClick:n,disabled:r,className:`p-2 rounded-full shadow hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors`,title:`New fact`,children:(0,j.jsx)(`span`,{className:`block text-xl ${r?`animate-spin`:``}`,children:`🔄`})})}),(0,j.jsxs)(`div`,{className:`flex flex-col md:flex-row items-center gap-6`,"data-fact-type":e?.fact_type,children:[(0,j.jsx)(`div`,{className:`text-6xl md:text-8xl flex-shrink-0 animate-bounce-slow`,children:e?.emoji}),(0,j.jsxs)(`div`,{className:`flex-1 text-center md:text-left`,children:[(0,j.jsx)(`div`,{className:`text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2`,children:e?.title}),(0,j.jsx)(Tn,{fact:e,error:t,isLoading:r})]})]})]}),Dn=e=>[...e].sort(()=>Math.random()-.5);function On(){let[e,n]=(0,D.useState)(void 0),[r,i]=(0,D.useState)(!0),[a,o]=(0,D.useState)(void 0),c=(0,D.useRef)(new Set),l=(0,D.useCallback)(async()=>{i(!0),o(void 0);try{c.current.size===Y.length&&c.current.clear();let e=Y.filter(e=>!c.current.has(e.fact_type)),[t]=Dn(e.length>0?e:Y);c.current.add(t.fact_type);let[r]=await s(t.sql);n({title:t.title,emoji:t.emoji,fact_type:t.fact_type,entity:r?.entity??void 0,parent_entity:r?.parent_entity,metric:r?.metric,unit:t.unit,context:[t.context,r?.context_suffix].filter(Boolean).join(` `)})}catch(e){console.error(`Error loading fun fact:`,e),o(e instanceof Error?e.message:`Failed to load fun fact`)}finally{i(!1)}},[]);return(0,D.useEffect)(()=>{l()},[l]),(0,D.useEffect)(()=>{let e=()=>{c.current.clear(),l()};return window.addEventListener(t,e),()=>window.removeEventListener(t,e)},[l]),(0,j.jsx)(En,{fact:e,onRefresh:l,isLoading:r,error:a})}var kn=`with
selected_streams as (
    select *
    from \${table}
    where \${year_condition}
),

normalized_platforms as (
    select
        case
            when
                lower(platform) like 'android%'
                and lower(platform) not like '%tv%'
                then 'Android OS'
            when
                lower(platform) like '%android_tv%'
                or lower(platform) like '%android tv%'
                then 'Android TV'
            when
                lower(platform) like '%google cast%'
                or lower(platform) like '%chromecast%'
                then 'Chromecast'
            when
                lower(platform) like 'ios%'
                or lower(platform) like '%partner ios%'
                or lower(platform) = 'iphone'
                then 'iOS'
            when
                lower(platform) like 'osx%'
                or lower(platform) like 'os x%'
                or lower(platform) = 'macintosh'
                then 'MacOS'
            when lower(platform) = 'homepod' then 'HomePod'
            when
                lower(platform) like 'sonos_%'
                or lower(platform) like '%partner sonos%'
                then 'Sonos'
            when
                lower(platform) like '%webos_tv%'
                or lower(platform) like '%webos tv%'
                then 'WebOS TV'
            when
                lower(platform) like 'webplayer%'
                or lower(platform) like 'web_player%'
                or lower(platform) like '%spotify web_player%'
                then 'WebPlayer'
            when lower(platform) like 'windows%' then 'Windows'
            else 'Others'
        end as platform
    from selected_streams
    where platform is not null
),

platform_counts as (
    select
        platform,
        count(*) as stream_count,
        count(*)::double / (
            select count(*)
            from selected_streams
            where platform is not null
        )::double * 100 as pct
    from normalized_platforms
    group by platform
),

top_platforms as (
    select
        platform,
        stream_count,
        pct,
        row_number()
            over (order by stream_count desc, platform desc)
        as stream_rank
    from platform_counts
    where platform != 'Others'
),

other_platforms as (
    select
        'Others' as platform,
        sum(stream_count) as stream_count,
        sum(pct) as pct
    from (
        select *
        from top_platforms
        where stream_rank > 3
        union all
        select
            platform,
            stream_count,
            pct,
            999 as stream_rank
        from platform_counts
        where platform = 'Others'
    )
)

select
    platform,
    stream_count::double as stream_count,
    pct
from (
    select
        platform,
        stream_count,
        pct
    from top_platforms
    where stream_rank <= 3
    union all
    select
        platform,
        stream_count,
        pct
    from other_platforms
    where stream_count > 0
)
order by
    case when platform = 'Others' then 1 else 0 end,
    stream_count desc,
    platform desc
`;function An(e){let t=b(e);return kn.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var jn=({data:t,isLoading:n})=>(0,j.jsx)(e,{title:`Your Sound Machine`,emoji:`📱`,isLoading:n,question:`Which platform do I use the most for listening?`,children:t?.length?t.length===1?(0,j.jsxs)(`p`,{className:`text-sm text-gray-400 dark:text-gray-500 italic text-center py-6`,children:[`All streams are on `,t[0].platform]}):(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:t[0].platform,sublabel:`${t[0].stream_count.toLocaleString()} streams`,labelColor:`text-brand-purple`}),(0,j.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:t.map(e=>(0,j.jsx)(`li`,{role:`listitem`,children:(0,j.jsx)(T,{label:e.platform,value:`${e.pct.toFixed(1)}%`,valueColor:`text-gray-600 dark:text-gray-400`,pct:e.pct,barColor:`bg-brand-purple`})},e.platform))})]}):(0,j.jsx)(i,{})});function Mn({year:e}){let{data:t,isLoading:n}=S({query:An(e),year:e});return(0,j.jsx)(jn,{data:t,isLoading:n})}var Nn=`with
artist_total as (
    select
        artist_name as artist,
        count(*) as total_streams
    from \${table}
    where artist_name is not null and \${year_condition}
    group by artist
),

artist_bins as (
    select
        case
            when total_streams = 1 then '1'
            when total_streams between 2 and 10 then '2-10'
            when total_streams between 11 and 100 then '11-100'
            when total_streams between 101 and 1000 then '101-1000'
            else '1000+'
        end as stream_bin,
        count(*) as artist_count,
        sum(total_streams) as streams_in_bin
    from artist_total
    group by stream_bin
)

select
    stream_bin,
    coalesce(artist_count, 0)::double as artist_count,
    coalesce(streams_in_bin, 0)::double as streams_in_bin,
    coalesce(
        round(streams_in_bin / sum(streams_in_bin) over (), 4), 0
    )::double as share_of_total_streams
from artist_bins
order by
    case stream_bin
        when '1' then 1
        when '2-10' then 2
        when '11-100' then 3
        when '101-1000' then 4
        when '1000+' then 5
    end
`;function Pn(e){let t=b(e);return Nn.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Fn=e=>{let t=t=>e.find(e=>e.stream_bin===t)?.share_of_total_streams||0,n=t(`1`),r=t(`2-10`),i=t(`11-100`),a=t(`101-1000`),o=t(`1000+`),s=n+r,c=i,l=a+o;return l>.6?{label:`Ultra Loyal`,emoji:`🔥`}:s>.6?{label:`Explorer`,emoji:`🔍`}:l>s?{label:`Favorites Driven`,emoji:`❤️`}:c>.4?{label:`Balanced Regular`,emoji:`⚖️`}:{label:`Curious`,emoji:`🧐`}},In=({data:t,isLoading:n})=>{let r=(t??[]).reduce((e,t)=>e+t.artist_count,0),a=Fn(t??[]),o=[{label:`1 stream`,value:(t?.[0]?.share_of_total_streams??0)*100,color:`bg-teal-400`,textColor:`text-teal-700 dark:text-teal-400`},{label:`2-10 streams`,value:(t?.[1]?.share_of_total_streams??0)*100,color:`bg-orange-400`,textColor:`text-orange-700 dark:text-orange-400`},{label:`11-100 streams`,value:(t?.[2]?.share_of_total_streams??0)*100,color:`bg-violet-400`,textColor:`text-violet-700 dark:text-violet-400`},{label:`101-1000 streams`,value:(t?.[3]?.share_of_total_streams??0)*100,color:`bg-blue-400`,textColor:`text-blue-700 dark:text-blue-400`},{label:`1000+ streams`,value:(t?.[4]?.share_of_total_streams??0)*100,color:`bg-rose-500`,textColor:`text-rose-700 dark:text-rose-400`}];return(0,j.jsx)(e,{title:`Artist Loyalty`,emoji:`🤝`,isLoading:n,question:`How loyal am I to my favorite artists?`,className:`h-full`,children:t?.length?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:a.label,sublabel:`${r.toLocaleString()} artists`,emoji:a.emoji}),(0,j.jsx)(`div`,{className:`space-y-2`,children:o.map(e=>(0,j.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,j.jsx)(`div`,{className:`w-3 h-3 rounded-full ${e.color} flex-shrink-0`}),(0,j.jsxs)(`div`,{className:`flex-1 min-w-0`,children:[(0,j.jsx)(`div`,{className:`flex justify-between items-center text-sm`,children:(0,j.jsx)(`span`,{className:`text-gray-600 dark:text-gray-400`,children:e.label})}),(0,j.jsx)(`div`,{className:`w-full bg-gray-100 dark:bg-slate-800 rounded-full h-1.5 mt-1 overflow-hidden`,children:(0,j.jsx)(`div`,{className:`${e.color} h-1.5 rounded-full`,style:{width:`${e.value}%`}})})]}),(0,j.jsxs)(`div`,{className:`text-sm font-medium ${e.textColor} w-14 text-right`,children:[e.value.toFixed(0),`%`]})]},e.label))})]}):(0,j.jsx)(i,{})})};function Ln({year:e}){let{data:t,isLoading:n}=S({query:Pn(e),year:e});return(0,j.jsx)(In,{data:t,isLoading:n})}var Rn=`with
daily_stats as (
    select
        dayname(ts::date) as day_name,
        count(*) as stream_count,
        coalesce(sum(ms_played), 0)::double as ms_played,
        (
            select count(*)
            from \${table}
            where \${year_condition}
        ) as total_count
    from \${table}
    where \${year_condition}
    group by dayname(ts::date)
)

select
    day_name,
    ms_played,
    stream_count::double as stream_count,
    stream_count::double / total_count * 100 as pct
from daily_stats
order by
    case day_name
        when 'Monday' then 1
        when 'Tuesday' then 2
        when 'Wednesday' then 3
        when 'Thursday' then 4
        when 'Friday' then 5
        when 'Saturday' then 6
        when 'Sunday' then 7
    end
`;function zn(e){let t=b(e);return Rn.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Bn={Monday:`Mon`,Tuesday:`Tue`,Wednesday:`Wed`,Thursday:`Thu`,Friday:`Fri`,Saturday:`Sat`,Sunday:`Sun`},Vn=({data:t,isLoading:n})=>{let[r,a]=(0,D.useState)(null),s=t?t.reduce((e,t)=>t.pct>e.pct?t:e,t[0]):void 0,l=t?Math.max(...t.map(e=>e.pct)):0;return(0,j.jsxs)(e,{title:`Your Power Day`,emoji:`📅`,isLoading:n,question:`Which day of the week do I listen the most?`,children:[t?.length?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:s.day_name,sublabel:`${s.stream_count.toLocaleString()} streams`,labelColor:`text-orange-400`}),(0,j.jsx)(`div`,{className:`grid grid-cols-7 gap-1`,onMouseLeave:()=>a(null),children:t.map(e=>{let t=e.day_name===s.day_name,n=e.pct/l*100;return(0,j.jsxs)(`div`,{className:`flex flex-col items-center gap-1`,children:[(0,j.jsx)(`div`,{className:`text-[10px] font-medium text-gray-600 dark:text-gray-400`,children:Bn[e.day_name]}),(0,j.jsx)(`div`,{className:`w-full h-16 bg-gray-200 dark:bg-slate-700/50 rounded-sm flex items-end overflow-hidden`,onMouseEnter:t=>{let n=t.currentTarget.getBoundingClientRect();a({x:n.left+n.width/2,y:n.top,day_name:e.day_name,stream_count:e.stream_count,ms_played:e.ms_played})},children:(0,j.jsx)(`div`,{className:`w-full rounded-sm transition-all duration-300 ${t?`bg-orange-400`:`bg-yellow-400`}`,style:{height:`${n}%`}})}),(0,j.jsxs)(`div`,{className:`text-[9px] text-gray-600 dark:text-gray-400`,children:[e.pct.toFixed(0),`%`]})]},e.day_name)})})]}):(0,j.jsx)(i,{}),r&&(0,j.jsx)(o,{x:r.x,y:r.y,title:r.day_name,rows:[`${r.stream_count.toLocaleString()} streams`,c(r.ms_played)]})]})};function Hn({year:e}){let{data:t,isLoading:n}=S({query:zn(e),year:e});return(0,j.jsx)(Vn,{data:t,isLoading:n})}var Un=`with
daily_streams as (
    select distinct ts::date as stream_date
    from \${table}
    where \${year_condition}
    order by ts::date
),

date_diffs as (
    select
        stream_date,
        date_diff(
            'day',
            lag(stream_date) over (order by stream_date),
            stream_date
        ) as day_diff
    from daily_streams
),

streak_groups as (
    select
        stream_date,
        sum(
            case when day_diff = 1 or day_diff is null then 0 else 1 end
        ) over (order by stream_date)
        as streak_id
    from date_diffs
),

streak_lengths as (
    select
        streak_id,
        count(*) as streak_length,
        min(stream_date) as start_date,
        max(stream_date) as end_date
    from streak_groups
    group by streak_id
)

select
    streak_length::integer as streak_days,
    start_date::varchar as start_date,
    end_date::varchar as end_date
from streak_lengths
order by streak_length desc
limit 1
`;function Wn(e){let t=b(e);return Un.replaceAll("${table}",_).replaceAll("${year_condition}",t)}function Gn(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`short`,day:`numeric`,year:`numeric`})}var Kn=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`What's my longest listening run ever?`:`What's my longest listening run in ${r}?`;return(0,j.jsx)(e,{title:`On a Roll`,emoji:`🔥`,isLoading:n,question:a,children:t?.streak_days?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:String(t.streak_days),sublabel:`days in a row`}),(0,j.jsxs)(l,{children:[Gn(t.start_date),` –`,` `,Gn(t.end_date)]})]}):(0,j.jsx)(i,{})})};function qn({year:e}){let{data:t,isLoading:n}=x({query:Wn(e),year:e});return(0,j.jsx)(Kn,{data:t,isLoading:n,year:e})}var Jn=`select
    cast(cast(ts as date) as varchar) as stream_date,
    cast(sum(ms_played) / 3600000.0 as double) as hours_played
from \${table}
where \${year_condition}
group by cast(ts as date)
order by hours_played desc
limit 1
`;function Yn(e){let t=b(e);return Jn.replaceAll("${table}",_).replaceAll("${year_condition}",t)}function Xn(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`long`,day:`numeric`,year:`numeric`})}function Zn(e){let t=Math.floor(e),n=Math.round((e-t)*60);return n===0?`${t}h`:`${t}h ${n}min`}var Qn=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`What's my most immersive day ever?`:`What's my most immersive day in ${r}?`;return(0,j.jsx)(e,{title:`Deep Dive`,emoji:`🎧`,isLoading:n,question:a,children:t?.hours_played?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:Zn(t.hours_played),sublabel:`in a day`}),(0,j.jsx)(l,{children:Xn(t.stream_date)})]}):(0,j.jsx)(i,{})})};function $n({year:e}){let{data:t,isLoading:n}=x({query:Yn(e),year:e});return(0,j.jsx)(Qn,{data:t,isLoading:n,year:e})}var er=`select
    cast(cast(ts as date) as varchar) as stream_date,
    cast(count(distinct artist_name) as integer) as artist_count
from \${table}
where \${year_condition}
group by cast(ts as date)
order by artist_count desc
limit 1
`;function tr(e){let t=b(e);return er.replaceAll("${table}",_).replaceAll("${year_condition}",t)}function nr(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`long`,day:`numeric`,year:`numeric`})}var rr=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`My most diverse listening day ever?`:`My most diverse listening day in ${r}?`;return(0,j.jsx)(e,{title:`Eclectic Day`,emoji:`🎨`,isLoading:n,question:a,children:t?.artist_count?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:String(t.artist_count),sublabel:`different artists`}),(0,j.jsx)(l,{children:nr(t.stream_date)})]}):(0,j.jsx)(i,{})})};function ir({year:e}){let{data:t,isLoading:n}=x({query:tr(e),year:e});return(0,j.jsx)(rr,{data:t,isLoading:n,year:e})}var ar=`select
    stream_date::varchar as stream_date,
    stream_count::double as stream_count
from \${table}
where \${year_condition}
order by stream_date
`;function or(e){let t=b(e,`year(stream_date)`);return ar.replaceAll("${table}",g).replaceAll("${year_condition}",t)}function sr({year:e}){let{data:t,isLoading:n}=S({query:or(e),year:e});return(0,j.jsx)(ce,{data:t,year:e,isLoading:n})}function cr({year:e}){return e===void 0?(0,j.jsx)(ce,{data:void 0,year:void 0}):(0,j.jsx)(sr,{year:e})}var lr=`select
    play_hour::int as play_hour,
    coalesce(count_streams, 0)::double as count_streams,
    coalesce(ms_played, 0)::double as ms_played
from (select unnest(range(24)) as play_hour)
left join (
    select
        hour(ts::datetime) as play_hour,
        count(*) as count_streams,
        sum(ms_played) as ms_played
    from \${table}
    where \${year_condition}
    group by hour(ts::datetime)
) using (play_hour)
order by play_hour
`;function ur(e){let t=b(e);return lr.replaceAll("${table}",_).replaceAll("${year_condition}",t)}function dr({year:e,maxHourlyCount:t}){let{data:n,isLoading:r}=S({query:ur(e),year:e});return(0,j.jsx)(oe,{data:n,maxHourlyCount:t,isLoading:r})}var fr=`select
    count(*)::double as session_count,
    max(duration_ms)::double as longest_session_ms,
    max(track_count)::double as longest_session_track_count,
    mode(hour(session_start::timestamp))::integer as peak_start_hour,
    avg(duration_ms) as avg_duration_ms,
    median(track_count) as median_tracks,
    max_by(session_start, duration_ms) as longest_session_date
from \${table}
where \${year_condition}
`;function pr(e){let t=b(e,`year(session_start::date)`);return fr.replaceAll("${table}",h).replaceAll("${year_condition}",t)}function mr(e){return e<12e5?{label:`Express`,emoji:`🏃`,color:`text-green-400`}:e<36e5?{label:`Balanced`,emoji:`🎧`,color:`text-blue-400`}:{label:`Marathon`,emoji:`🏔️`,color:`text-purple-400`}}var hr=({data:t,isLoading:n})=>{let r=t?mr(t.avg_duration_ms):null;return(0,j.jsx)(e,{title:`Listening sessions`,emoji:`🎛️`,isLoading:n,question:`How are my listening sessions structured?`,className:`h-full`,children:t?.session_count?(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(C,{label:r.label,sublabel:`${t.session_count.toLocaleString()} sessions`,emoji:r.emoji,labelColor:r.color}),(0,j.jsxs)(`div`,{className:`space-y-3`,children:[(0,j.jsxs)(`div`,{className:`grid grid-cols-2 gap-2 text-sm`,children:[(0,j.jsxs)(`div`,{className:`text-center p-2 bg-gray-100 dark:bg-slate-700/50 rounded-lg`,children:[(0,j.jsx)(`div`,{className:`font-semibold text-gray-800 dark:text-gray-200`,children:c(Math.round(t.avg_duration_ms))}),(0,j.jsx)(`div`,{className:`text-xs text-gray-500 dark:text-gray-400`,children:`average duration`})]}),(0,j.jsxs)(`div`,{className:`text-center p-2 bg-gray-100 dark:bg-slate-700/50 rounded-lg`,children:[(0,j.jsxs)(`div`,{className:`font-semibold text-gray-800 dark:text-gray-200`,children:[Math.round(t.median_tracks),` tracks`]}),(0,j.jsx)(`div`,{className:`text-xs text-gray-500 dark:text-gray-400`,children:`median per session`})]})]}),(0,j.jsxs)(l,{children:[`Longest:`,` `,c(Math.round(t.longest_session_ms)),` `,`— `,t.longest_session_track_count,` tracks on`,` `,new Date(t.longest_session_date).toLocaleDateString()]}),(0,j.jsxs)(l,{children:[`Favorite start time:`,` `,String(t.peak_start_hour).padStart(2,`0`),`h`]}),(0,j.jsx)(`p`,{className:`text-[10px] text-gray-400 dark:text-gray-600 text-center`,children:`A session = consecutive streams with gaps ≤ 15 min`})]})]}):(0,j.jsx)(i,{})})};function gr({year:e}){let{data:t,isLoading:n}=x({query:pr(e),year:e});return(0,j.jsx)(hr,{data:t,isLoading:n})}var _r=`select
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    artist_name is not null
    and \${year_condition}
group by artist_name
order by count_streams desc
limit 5
`;function vr(e){let t=b(e);return _r.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var yr=(0,D.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.artist_name,secondary:c(e.ms_played).split(` `)[0],score:e.count_streams.toLocaleString()}));return(0,j.jsx)(e,{title:`Top Artists`,emoji:`🎤`,isLoading:n,children:t?.length?(0,j.jsx)(w,{items:r}):(0,j.jsx)(i,{})})});function br({year:e}){let{data:t,isLoading:n}=S({query:vr(e),year:e});return(0,j.jsx)(yr,{data:t,isLoading:n})}var xr=`select
    album_name,
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    album_name is not null
    and artist_name is not null
    and \${year_condition}
group by album_name, artist_name
order by count_streams desc
limit 5
`;function Sr(e){let t=b(e);return xr.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Cr=(0,D.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.album_name,secondary:e.artist_name,score:e.count_streams.toLocaleString()}));return(0,j.jsx)(e,{title:`Top Albums`,emoji:`💿`,isLoading:n,children:t?.length?(0,j.jsx)(w,{items:r}):(0,j.jsx)(i,{})})});function wr({year:e}){let{data:t,isLoading:n}=S({query:Sr(e),year:e});return(0,j.jsx)(Cr,{data:t,isLoading:n})}var Tr=`select
    track_name,
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    track_name is not null
    and artist_name is not null
    and \${year_condition}
group by track_name, artist_name
order by count_streams desc
limit 5
`;function Er(e){let t=b(e);return Tr.replaceAll("${table}",_).replaceAll("${year_condition}",t)}var Dr=(0,D.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.track_name,secondary:e.artist_name,score:e.count_streams.toLocaleString()}));return(0,j.jsx)(e,{title:`Top Tracks`,emoji:`🎵`,isLoading:n,children:t?.length?(0,j.jsx)(w,{items:r}):(0,j.jsx)(i,{})})});function Or({year:e}){let{data:t,isLoading:n}=S({query:Er(e),year:e});return(0,j.jsx)(Dr,{data:t,isLoading:n})}var kr=(0,D.memo)(Et),Ar=(0,D.memo)(At),jr=(0,D.memo)(Ft),Mr=(0,D.memo)(zt),Nr=(0,D.memo)(Ut),Pr=(0,D.memo)(Xt),Fr=(0,D.memo)(en),Ir=(0,D.memo)(on),Lr=(0,D.memo)(On),Rr=(0,D.memo)(Mn),zr=(0,D.memo)(Ln),Br=(0,D.memo)(Hn),Vr=(0,D.memo)(qn),Hr=(0,D.memo)($n),Ur=(0,D.memo)(ir),Wr=(0,D.memo)(cr),Gr=(0,D.memo)(dr),Kr=(0,D.memo)(gr),qr=(0,D.memo)(br),Jr=(0,D.memo)(wr),Yr=(0,D.memo)(Or);function Xr(){let{summarize:e,year:t,setYear:n,chartYear:r}=ae();return(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`div`,{className:`mt-4 mb-6`,children:(0,j.jsx)(Lr,{})}),e&&(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(re,{value:t,min:new Date(Number(e.min_datetime)).getFullYear(),max:new Date(Number(e.max_datetime)).getFullYear(),onChange:n}),(0,j.jsxs)(`div`,{className:`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`,children:[(0,j.jsx)(Yr,{year:r}),(0,j.jsx)(qr,{year:r}),(0,j.jsx)(Jr,{year:r}),(0,j.jsx)(`div`,{className:`md:col-span-3`,children:(0,j.jsx)(Wr,{year:r})}),(0,j.jsx)(kr,{year:r}),(0,j.jsx)(Ar,{year:r}),(0,j.jsx)(jr,{year:r}),(0,j.jsx)(`div`,{className:`md:col-span-2`,children:(0,j.jsx)(Nr,{year:r})}),(0,j.jsx)(Mr,{year:r}),(0,j.jsx)(Pr,{year:r}),(0,j.jsx)(`div`,{className:`row-span-2`,children:(0,j.jsx)(zr,{year:r})}),(0,j.jsx)(Fr,{year:r}),(0,j.jsx)(`div`,{className:`row-span-2`,children:(0,j.jsx)(Kr,{year:r})}),(0,j.jsx)(Ir,{year:r}),(0,j.jsx)(`div`,{className:`row-span-3 md:col-span-2`,children:(0,j.jsx)(Gr,{year:r})}),(0,j.jsx)(Rr,{year:r}),(0,j.jsx)(Br,{year:r}),(0,j.jsx)(Vr,{year:r}),(0,j.jsx)(Hr,{year:r}),(0,j.jsx)(Ur,{year:r})]})]})]})}function Zr(){return(0,j.jsxs)(`svg`,{width:`50`,height:`50`,viewBox:`0 0 50 50`,xmlns:`http://www.w3.org/2000/svg`,children:[(0,j.jsx)(`defs`,{children:(0,j.jsxs)(`linearGradient`,{id:`spinner-gradient`,x1:`0%`,y1:`0%`,x2:`100%`,y2:`0%`,children:[(0,j.jsx)(`stop`,{offset:`0%`,style:{stopColor:`#3498db`,stopOpacity:1}}),(0,j.jsx)(`stop`,{offset:`100%`,style:{stopColor:`#e74c3c`,stopOpacity:1}})]})}),(0,j.jsx)(`circle`,{cx:`25`,cy:`25`,r:`20`,fill:`none`,strokeWidth:`5`,stroke:`url(#spinner-gradient)`,strokeLinecap:`round`,children:(0,j.jsx)(`animateTransform`,{attributeName:`transform`,type:`rotate`,dur:`1s`,from:`0 25 25`,to:`360 25 25`,repeatCount:`indefinite`})})]})}var Qr=(0,D.lazy)(()=>E(()=>import(`./LabView.C5PXD7uc.js`).then(e=>({default:e.LabView})),__vite__mapDeps([0,1,2,3,4,5,6,7,8]))),$r=(0,D.lazy)(()=>E(()=>import(`./ChatView.DdfZekLt.js`).then(e=>({default:e.ChatView})),__vite__mapDeps([9,2,3,4,5,6,7,10,11,8]))),ei=(0,D.lazy)(()=>E(()=>import(`./QueryView.DHkxMkYz.js`).then(e=>({default:e.QueryView})),__vite__mapDeps([12,2,3,5]))),X=[{id:`simple`,label:`✨ Simple`,tooltip:`Curated and guided overview of your listening data`},{id:`lab`,label:`🔬 Lab`,tooltip:`Experimental insights and advanced visualizations`},{id:`chat`,label:`💬 Chat (beta)`,tooltip:`Conversational exploration using a built-in LLM`},{id:`query`,label:`⌨️ Query`,tooltip:`Direct SQL-based exploration of the dataset`}];function Z(){return(0,j.jsx)(`div`,{className:`flex justify-center py-12`,children:(0,j.jsx)(Zr,{})})}function Q({id:e,active:t,children:n}){return(0,j.jsx)(`div`,{role:`tabpanel`,id:`panel-${e}`,"aria-labelledby":`tab-${e}`,tabIndex:t?0:-1,hidden:!t,children:(0,j.jsx)(ie.Provider,{value:t,children:n})})}function ti(){let[e,t]=(0,D.useState)(`simple`),[n,r]=(0,D.useState)(()=>new Set([`simple`])),[i,a]=(0,D.useState)(0),o=(0,D.useRef)(void 0),s=X.findIndex(t=>t.id===e),c=(0,D.useCallback)(e=>{t(e),r(t=>t.has(e)?t:new Set(t).add(e))},[]),l=(0,D.useCallback)(e=>{o.current=e,c(`query`),a(e=>e+1)},[c]);return(0,j.jsx)(se.Provider,{value:l,children:(0,j.jsxs)(`div`,{className:`py-8 animate-slide-up`,children:[(0,j.jsxs)(`div`,{className:`relative mb-8 bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 max-w-xl mx-auto`,children:[(0,j.jsx)(`div`,{className:`absolute top-1.5 left-1.5 h-[calc(100%-0.75rem)] bg-gradient-brand rounded-xl shadow-glow transition-transform duration-300 ease-out`,style:{width:`calc(${(100/X.length).toFixed(4)}% - 0.25rem)`,transform:`translateX(calc(${s} * (100% + 0.125rem)))`}}),(0,j.jsx)(`div`,{className:`relative flex gap-1`,role:`tablist`,children:X.map(t=>(0,j.jsx)(`button`,{id:`tab-${t.id}`,role:`tab`,"aria-selected":e===t.id,"aria-controls":`panel-${t.id}`,title:t.tooltip,onClick:()=>c(t.id),className:`relative z-10 flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${e===t.id?`text-white`:`text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200`}`,children:t.label},t.id))})]}),(0,j.jsxs)(`div`,{children:[(0,j.jsx)(Q,{id:`simple`,active:e===`simple`,children:(0,j.jsx)(Xr,{})}),n.has(`lab`)&&(0,j.jsx)(Q,{id:`lab`,active:e===`lab`,children:(0,j.jsx)(D.Suspense,{fallback:(0,j.jsx)(Z,{}),children:(0,j.jsx)(Qr,{})})}),n.has(`chat`)&&(0,j.jsx)(Q,{id:`chat`,active:e===`chat`,children:(0,j.jsx)(D.Suspense,{fallback:(0,j.jsx)(Z,{}),children:(0,j.jsx)($r,{})})}),n.has(`query`)&&(0,j.jsx)(Q,{id:`query`,active:e===`query`,children:(0,j.jsx)(D.Suspense,{fallback:(0,j.jsx)(Z,{}),children:(0,j.jsx)(ei,{initialQuery:o.current,onQueryConsumed:()=>{o.current=void 0}},i)})})]})]})})}var ni=8e3;function ri({message:e,onDismiss:t}){let[n,r]=(0,D.useState)(!1),i=(0,D.useRef)(ni),a=(0,D.useRef)(Date.now());return(0,D.useEffect)(()=>{i.current=ni,a.current=Date.now()},[e]),(0,D.useEffect)(()=>{if(n){i.current=Math.max(0,i.current-(Date.now()-a.current));return}a.current=Date.now();let e=setTimeout(t,i.current);return()=>clearTimeout(e)},[n,e,t]),(0,j.jsxs)(`div`,{role:`alert`,"aria-live":`assertive`,"aria-atomic":`true`,onMouseEnter:()=>r(!0),onMouseLeave:()=>r(!1),className:`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-lg bg-rose-700 px-5 py-3 text-white shadow-lg`,children:[(0,j.jsx)(`span`,{className:`select-text`,children:e}),(0,j.jsx)(`button`,{type:`button`,onClick:t,className:`ml-1 rounded p-0.5 hover:bg-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`,"aria-label":`Dismiss error`,children:`✕`})]})}var ii={select:`Waking the duck…`,instantiate:`Teaching it to swim…`,connect:`Smoothing feathers…`,extensions:`Almost afloat…`};function ai({initialDb:e=null,initialIsDataDropped:t=!1,initialIsDataReady:n=!1}){let{db:r,stage:i,percent:a,error:o,retry:s}=yt({initialDb:e}),[c,l]=(0,D.useState)(t),[u,d]=(0,D.useState)(n),[f,p]=(0,D.useState)(null),[ee,m]=(0,D.useState)(null),te=(0,D.useCallback)(()=>p(null),[]),{isDemoReady:h,handleDemoButtonClick:g,demoJsonUrl:_,demoProgress:v}=vt({onFail:()=>p(`Could not load the demo data. Please try again.`)}),y=ee??v;async function ne(e){if(e){d(!1),l(!0),m(null);try{await pt(e,(e,t)=>m({stage:e,percent:t})),d(!0)}catch(e){console.error(`Failed to upload files:`,e),d(!1),l(!1),p(nt(e))}finally{m(null)}}}return r?(0,j.jsxs)(j.Fragment,{children:[(!c||u)&&!y&&(0,j.jsxs)(`div`,{className:`flex flex-col md:flex-row gap-4 items-stretch animate-fade-in motion-reduce:animate-none`,children:[(0,j.jsx)(`div`,{className:`flex-grow transition-all duration-300`,children:(0,j.jsx)(it,{handleValidatedFiles:ne,onFail:e=>p(nt(e))})}),(0,j.jsxs)(`div`,{className:`flex flex-col justify-center gap-4`,children:[(0,j.jsx)(gt,{label:`?`,tooltip:`How do I get my data?`}),_&&(0,j.jsx)(ht,{label:`↓`,tooltip:`Load demo data`,handleClick:g})]})]}),y&&(0,j.jsx)(mt,{stage:y.stage,percent:y.percent}),(u||h)&&(0,j.jsx)(ti,{}),f&&(0,j.jsx)(ri,{message:f,onDismiss:te})]}):(0,j.jsx)(St,{stage:ii[i??`select`],percent:a,error:o,onRetry:s})}var oi=`m-auto w-full max-w-7xl px-6 sm:px-14 md:px-24 lg:px-32 leading-7`;function si(){return(0,j.jsx)(`footer`,{className:`relative z-10 py-10 print:hidden ${oi}`,children:(0,j.jsx)(`p`,{className:`text-sm text-slate-500 dark:text-slate-400`,children:`Music stats • made with ❤️ & 🔐`})})}var $=`flex items-center rounded-sm text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500`,ci={system:{icon:`M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z`,label:e=>`System (${e})`},dark:{icon:`M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z`,label:()=>`Dark`},light:{icon:`M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z`,label:()=>`Light`}},li=({path:e})=>(0,j.jsx)(`svg`,{"aria-hidden":`true`,className:`w-3.5 h-3.5`,fill:`none`,stroke:`currentColor`,viewBox:`0 0 24 24`,children:(0,j.jsx)(`path`,{strokeLinecap:`round`,strokeLinejoin:`round`,strokeWidth:2,d:e})}),ui=e=>{let t=r.indexOf(e);return r[(t+1)%r.length]};function di(){let{theme:e,setTheme:t,systemTheme:n}=(0,D.useContext)(u),r=ci[e],i=r.label(n),a=ui(e),o=ci[a].label(n);return(0,j.jsx)(`button`,{type:`button`,onClick:()=>t(a),className:$,"aria-label":`Current theme: ${i}. Click to change to ${o}.`,title:i,children:(0,j.jsx)(li,{path:r.icon})})}var fi=`https://github.com/Gudsfile/tracksy`,pi=`https://gudsfile.github.io/tracksy/blog/`,mi=`M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z`,hi=300,gi=`(prefers-reduced-motion: reduce)`,_i=()=>window.matchMedia?.(gi)?.matches??!1;function vi(){let[e,t]=(0,D.useState)(()=>+!!_i());return(0,D.useEffect)(()=>{if(_i())return;let e=0,n=()=>{e=0,t(Math.min(window.scrollY/hi,1))},r=()=>{e||=window.requestAnimationFrame(n)};return n(),window.addEventListener(`scroll`,r,{passive:!0}),()=>{window.removeEventListener(`scroll`,r),e&&window.cancelAnimationFrame(e)}},[]),e}function yi(){let e=vi();return(0,j.jsxs)(j.Fragment,{children:[(0,j.jsxs)(`header`,{className:`fixed top-0 inset-x-0 z-50`,children:[(0,j.jsx)(`div`,{"data-testid":`header-background`,"aria-hidden":`true`,style:{opacity:e},className:`absolute inset-0 bg-gray-50/80 dark:bg-slate-950/80 backdrop-blur-2xl shadow-2xl`}),(0,j.jsx)(`div`,{className:`relative ${oi}`,children:(0,j.jsxs)(`div`,{className:`flex items-center w-full gap-2 p-1 pl-0`,children:[(0,j.jsxs)(`a`,{href:`/tracksy/pr-preview/pr-752`,className:`${$} gap-2 text-base font-medium min-w-0`,children:[(0,j.jsx)(`span`,{"aria-hidden":`true`,className:`text-[2rem] leading-10`,children:`🦆`}),(0,j.jsx)(`span`,{className:`truncate`,children:`Tracksy`})]}),(0,j.jsxs)(`nav`,{"aria-label":`Main menu`,className:`flex items-center gap-x-5 h-12 ms-auto`,children:[(0,j.jsxs)(`a`,{href:pi,target:`_blank`,rel:`noopener noreferrer`,"aria-label":`Read the blog (opens in a new tab)`,className:`${$} text-sm font-medium`,children:[`Read the blog`,(0,j.jsx)(`span`,{"aria-hidden":`true`,className:`ms-1`,children:`↗`})]}),(0,j.jsx)(`a`,{href:fi,target:`_blank`,rel:`noopener noreferrer`,"aria-label":`Tracksy on GitHub`,title:`Tracksy on GitHub`,className:$,children:(0,j.jsx)(`svg`,{"aria-hidden":`true`,className:`w-3.5 h-3.5`,viewBox:`0 0 496 512`,children:(0,j.jsx)(`path`,{fill:`currentColor`,d:mi})})}),(0,j.jsx)(di,{})]})]})})]}),(0,j.jsx)(`div`,{"aria-hidden":`true`,className:`h-14 shrink-0`})]})}function bi(){return(0,j.jsx)(n,{children:(0,j.jsxs)(`div`,{className:`min-h-screen flex flex-col bg-gray-50 dark:bg-slate-950 relative transition-colors duration-300`,children:[(0,j.jsx)(yi,{}),(0,j.jsx)(`div`,{className:`flex flex-1 items-center justify-center px-4 relative z-10`,children:(0,j.jsxs)(`div`,{className:`max-w-4xl w-full mx-auto py-12`,children:[(0,j.jsx)(`h1`,{className:`text-4xl md:text-5xl font-bold text-center mb-8 animate-fade-in`,children:(0,j.jsx)(`a`,{href:`/tracksy/pr-preview/pr-752`,className:`bg-gradient-brand bg-clip-text text-transparent hover:opacity-80 transition-opacity drop-shadow-sm`,children:`Tracksy`})}),(0,j.jsx)(ai,{})]})}),(0,j.jsx)(si,{})]})})}export{bi as App};