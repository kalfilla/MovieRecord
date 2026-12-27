#!/usr/bin/env bash
set -euo pipefail

# MovieRecord local all-in-one Docker Compose installer and manager.
# Usage:
#   scripts/install-local.sh [up|stop|down|status|logs] [--port PORT] [--with-ai] [--no-build]

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="${REPO_ROOT}/deploy"
COMPOSE_FILE="${DEPLOY_DIR}/compose.prod.yaml"
ENV_FILE="${DEPLOY_DIR}/.env.prod"
ENV_EXAMPLE="${DEPLOY_DIR}/.env.prod.example"

ACTION="up"
PORT="4200"
WITH_AI="false"
DO_BUILD="true"

while [[ $# -gt 0 ]]; do
  case "$1" in
    up|stop|down|status|logs)
      ACTION="$1"
      shift
      ;;
    --port)
      PORT="$2"
      shift 2
      ;;
    --port=*)
      PORT="${1#*=}"
      shift
      ;;
    --with-ai)
      WITH_AI="true"
      shift
      ;;
    --no-build)
      DO_BUILD="false"
      shift
      ;;
    --build)
      DO_BUILD="true"
      shift
      ;;
    -h|--help)
      echo "Usage: scripts/install-local.sh [up|stop|down|status|logs] [--port PORT] [--with-ai] [--no-build]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker is not installed or not on PATH." >&2
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "Error: docker compose plugin is required." >&2
  exit 1
fi

generate_secret() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 20
  elif command -v python3 >/dev/null 2>&1; then
    python3 -c "import secrets; print(secrets.token_hex(20))"
  else
    echo "Error: openssl or python3 is required to generate random secrets." >&2
    exit 1
  fi
}

ensure_env_file() {
  mkdir -p "${DEPLOY_DIR}/volumes/media-ro" "${DEPLOY_DIR}/volumes/media-rw"
  if [[ -f "${ENV_FILE}" ]]; then
    return 0
  fi
  if [[ ! -f "${ENV_EXAMPLE}" ]]; then
    echo "Error: missing template ${ENV_EXAMPLE}" >&2
    exit 1
  fi

  local pg_pw mr_db_pw kc_db_pw kc_admin_pw
  pg_pw="$(generate_secret)"
  mr_db_pw="$(generate_secret)"
  kc_db_pw="$(generate_secret)"
  kc_admin_pw="$(generate_secret)"

  cp "${ENV_EXAMPLE}" "${ENV_FILE}"
  sed -i \
    -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=${pg_pw}|" \
    -e "s|^MOVIERECORD_DB_PASSWORD=.*|MOVIERECORD_DB_PASSWORD=${mr_db_pw}|" \
    -e "s|^KEYCLOAK_DB_PASSWORD=.*|KEYCLOAK_DB_PASSWORD=${kc_db_pw}|" \
    -e "s|^KC_BOOTSTRAP_ADMIN_USERNAME=.*|KC_BOOTSTRAP_ADMIN_USERNAME=admin|" \
    -e "s|^KC_BOOTSTRAP_ADMIN_PASSWORD=.*|KC_BOOTSTRAP_ADMIN_PASSWORD=${kc_admin_pw}|" \
    -e "s|^MR_PUBLIC_URL=.*|MR_PUBLIC_URL=http://localhost:${PORT}|" \
    -e "s|^OIDC_ISSUER=.*|OIDC_ISSUER=http://localhost:${PORT}/auth/realms/movierecord|" \
    -e "s|^NGINX_PORT=.*|NGINX_PORT=${PORT}|" \
    -e "s|^MEDIA_LIBRARY_RO_PATH=.*|MEDIA_LIBRARY_RO_PATH=./volumes/media-ro|" \
    -e "s|^MEDIA_STAGING_RW_PATH=.*|MEDIA_STAGING_RW_PATH=./volumes/media-rw|" \
    "${ENV_FILE}"
  chmod 600 "${ENV_FILE}"
  echo "Created ${ENV_FILE} with generated random passwords (chmod 600)."
  echo "Review ${ENV_FILE} if you want to customize media paths or MR_PRIMEUI_LICENSE."
}

COMPOSE_ARGS=(--env-file "${ENV_FILE}" -f "${COMPOSE_FILE}")
if [[ "${WITH_AI}" == "true" ]]; then
  COMPOSE_ARGS+=(--profile ai)
fi

case "${ACTION}" in
  up)
    ensure_env_file
    if [[ "${DO_BUILD}" == "true" ]]; then
      docker compose "${COMPOSE_ARGS[@]}" up -d --build
    else
      docker compose "${COMPOSE_ARGS[@]}" up -d
    fi
    echo ""
    echo "MovieRecord stack is starting:"
    echo "  Manager SPA:     http://localhost:${PORT}/manager/"
    echo "  Keycloak Admin:  http://localhost:${PORT}/auth/admin/"
    echo "  Env file:        ${ENV_FILE} (contains generated admin password; do not commit)"
    echo "  Local Agent:     java -jar apps/agent/target/movierecord-agent.jar"
    ;;
  stop)
    docker compose "${COMPOSE_ARGS[@]}" stop
    ;;
  down)
    docker compose "${COMPOSE_ARGS[@]}" down
    ;;
  status)
    docker compose "${COMPOSE_ARGS[@]}" ps
    ;;
  logs)
    docker compose "${COMPOSE_ARGS[@]}" logs -f --tail=100
    ;;
esac
