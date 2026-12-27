#!/usr/bin/env bash
set -euo pipefail

# PostgreSQL 17 backup and restore helper for the MovieRecord Compose stack.
# Usage:
#   scripts/db-backup-restore.sh backup [backup-dir]
#   scripts/db-backup-restore.sh restore <backup-dir>

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPOSE_FILE="${REPO_ROOT}/deploy/compose.prod.yaml"
ENV_FILE="${REPO_ROOT}/deploy/.env.prod"

if [[ $# -lt 1 ]]; then
  echo "Usage: scripts/db-backup-restore.sh <backup|restore> [dir]" >&2
  exit 1
fi

MODE="$1"
TARGET_DIR="${2:-${REPO_ROOT}/backups/$(date -u +%Y%m%dT%H%M%SZ)}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "Error: missing ${ENV_FILE}. Run scripts/install-local.sh first." >&2
  exit 1
fi

COMPOSE_ARGS=(--env-file "${ENV_FILE}" -f "${COMPOSE_FILE}")
PG_USER="${POSTGRES_USER:-postgres}"

case "${MODE}" in
  backup)
    mkdir -p "${TARGET_DIR}"
    echo "Backing up PostgreSQL databases to ${TARGET_DIR} ..."
    docker compose "${COMPOSE_ARGS[@]}" exec -T db pg_dump -U "${PG_USER}" -Fc movierecord > "${TARGET_DIR}/movierecord.dump"
    docker compose "${COMPOSE_ARGS[@]}" exec -T db pg_dump -U "${PG_USER}" -Fc keycloak > "${TARGET_DIR}/keycloak.dump"
    (cd "${TARGET_DIR}" && sha256sum movierecord.dump keycloak.dump > SHA256SUMS.txt)
    echo "Backup completed: ${TARGET_DIR}"
    ;;
  restore)
    if [[ ! -f "${TARGET_DIR}/movierecord.dump" || ! -f "${TARGET_DIR}/keycloak.dump" ]]; then
      echo "Error: expected movierecord.dump and keycloak.dump in ${TARGET_DIR}" >&2
      exit 1
    fi
    echo "Restoring PostgreSQL databases from ${TARGET_DIR} ..."
    docker compose "${COMPOSE_ARGS[@]}" exec -T db pg_restore -U "${PG_USER}" -d movierecord --clean --if-exists < "${TARGET_DIR}/movierecord.dump"
    docker compose "${COMPOSE_ARGS[@]}" exec -T db pg_restore -U "${PG_USER}" -d keycloak --clean --if-exists < "${TARGET_DIR}/keycloak.dump"
    echo "Restore completed from: ${TARGET_DIR}"
    ;;
  *)
    echo "Unknown mode: ${MODE} (expected 'backup' or 'restore')" >&2
    exit 1
    ;;
esac
