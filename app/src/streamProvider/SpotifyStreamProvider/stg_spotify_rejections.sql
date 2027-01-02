-- Spotify files without streams that read_json accepts but the legacy
-- pipeline rejected: a blank file (JSON.parse failed on it) and a null record
-- (the JS validation failed on it). Each row raises the error. Run only when
-- the file stages no stream: a blank file never does, and with streams
-- stg_spotify_columns.sql checks for null records.
select error('Blank Spotify streaming history file') as rejection
from read_text(${file}) as file_text
where regexp_full_match(file_text.content, '[ \t\n\r]*')
union all
select error('Null record in Spotify streaming history') as rejection
from read_json_objects(${file}, format = 'array') as records (obj)
where json_type(records.obj) = 'NULL'
