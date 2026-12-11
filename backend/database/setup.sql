\if :{?DB_NAME}
\else
\set DB_NAME internflow
\endif

SELECT format('CREATE DATABASE %I', :'DB_NAME')
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'DB_NAME') \gexec

\connect :DB_NAME
\ir schema.sql
