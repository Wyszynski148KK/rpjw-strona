#!/bin/bash

create_database() {
  local database="$1"
  local password="$2"

  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
    --set=db_name="$database" --set=db_password="$password" <<'SQL'
CREATE ROLE :"db_name" LOGIN PASSWORD :'db_password';
CREATE DATABASE :"db_name" OWNER :"db_name" ENCODING 'UTF8' TEMPLATE template0;
REVOKE ALL ON DATABASE :"db_name" FROM PUBLIC;
SQL
}

create_database rpjw_prod "${POSTGRES_PROD_PASSWORD:?Brak POSTGRES_PROD_PASSWORD}"
create_database rpjw_staging "${POSTGRES_STAGING_PASSWORD:?Brak POSTGRES_STAGING_PASSWORD}"
