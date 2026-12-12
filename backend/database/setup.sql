\if :{?DB_NAME}
\else
\set DB_NAME internflow
\endif

SELECT format('CREATE DATABASE %I', :'DB_NAME')
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'DB_NAME') \gexec

\connect :DB_NAME
\ir schema.sql
\ir migrations/001_create_users.sql
\ir migrations/002_create_applications.sql
\ir migrations/003_admin_management.sql
