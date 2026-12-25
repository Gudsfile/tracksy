-- Columns of stg_deezer.sql the sheet provides: ip_addr and platform copy a
-- sheet column, so without it they are missing, not just NULL.
-- DESCRIBE only binds read_xlsx: it reads the sheet header, not its rows.
-- sqruff does not parse DESCRIBE, hence the noqa.
with sheet_columns as (
    select sheet.column_name as sheet_column
    -- noqa: disable=LT01,LT02
    from (
        describe select * from read_xlsx(${file}, sheet = '10_listeningHistory')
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
