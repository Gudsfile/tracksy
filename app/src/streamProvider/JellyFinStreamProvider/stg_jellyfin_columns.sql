-- Columns of stg_jellyfin.sql the report provides: platform copies the
-- ClientName column, so without it platform is missing, not just NULL.
-- DESCRIBE only binds read_csv: it reads the header and sniffs a sample, not
-- the whole file. sqruff does not parse DESCRIBE, hence the noqa.
with report_columns as (
    select report.column_name as report_column
    -- noqa: disable=LT01,LT02
    from (
        describe select * from read_csv(${file}, header = true)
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
