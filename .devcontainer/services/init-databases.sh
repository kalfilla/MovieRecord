#!/usr/bin/env bash
set -euo pipefail

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set ON_ERROR_STOP=1 \
  --set app_password="$MOVIERECORD_DB_PASSWORD" \
  --set keycloak_password="$KEYCLOAK_DB_PASSWORD" <<'SQL'
CREATE ROLE movierecord LOGIN PASSWORD :'app_password';
CREATE ROLE keycloak LOGIN PASSWORD :'keycloak_password';
CREATE DATABASE movierecord OWNER movierecord;
CREATE DATABASE keycloak OWNER keycloak;
REVOKE CONNECT ON DATABASE movierecord, keycloak, postgres, template1 FROM PUBLIC;
SQL
