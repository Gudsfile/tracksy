-- Deezer listening history: sheet 10_listeningHistory of the XLSX export.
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
    from read_xlsx(${file}, sheet = '10_listeningHistory')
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
