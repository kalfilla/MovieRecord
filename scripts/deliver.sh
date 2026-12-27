#!/usr/bin/env bash
set -euo pipefail

# MovieRecord multi-component delivery & release packager.
# Builds and bundles backend, web SPA, Local Discovery Agent, deployment manifests,
# and optional Docker images with SHA256SUMS.txt and RELEASE_MANIFEST.json.

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="1.0.0"
OUT_DIR=""
COMPONENTS="backend,web,agent,deploy,docker"
SKIP_TESTS="false"
SKIP_DOCKER="false"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --version)
      VERSION="$2"
      shift 2
      ;;
    --version=*)
      VERSION="${1#*=}"
      shift
      ;;
    --out-dir)
      OUT_DIR="$2"
      shift 2
      ;;
    --out-dir=*)
      OUT_DIR="${1#*=}"
      shift
      ;;
    --components)
      COMPONENTS="$2"
      shift 2
      ;;
    --components=*)
      COMPONENTS="${1#*=}"
      shift
      ;;
    --skip-tests)
      SKIP_TESTS="true"
      shift
      ;;
    --skip-docker)
      SKIP_DOCKER="true"
      shift
      ;;
    -h|--help)
      echo "Usage: scripts/deliver.sh [--version VER] [--out-dir DIR] [--components backend,web,agent,deploy,docker] [--skip-tests] [--skip-docker]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -z "${OUT_DIR}" ]]; then
  OUT_DIR="${REPO_ROOT}/dist/release-${VERSION}"
fi

has_component() {
  local target="$1"
  [[ ",${COMPONENTS}," == *",${target},"* ]]
}

rm -rf "${OUT_DIR}"
mkdir -p "${OUT_DIR}"

echo "=== MovieRecord Delivery v${VERSION} ==="
echo "Output:     ${OUT_DIR}"
echo "Components: ${COMPONENTS}"

if [[ "${SKIP_TESTS}" != "true" ]]; then
  echo "--- Running quality gates ---"
  (cd "${REPO_ROOT}/apps/backend" && mvn -B test)
  (cd "${REPO_ROOT}/apps/agent" && mvn -B test)
  (cd "${REPO_ROOT}" && pnpm --filter movierecord-web test && pnpm --filter movierecord-web typecheck)
  python3 "${REPO_ROOT}/scripts/check-agents.py"
  python3 "${REPO_ROOT}/scripts/check-repo-hygiene.py"
fi

if has_component "backend"; then
  echo "--- Packaging backend ---"
  mkdir -p "${OUT_DIR}/backend"
  (cd "${REPO_ROOT}/apps/backend" && mvn -B -DskipTests package)
  cp "${REPO_ROOT}/apps/backend/target/MovieRecord.jar" "${OUT_DIR}/backend/MovieRecord.jar"
fi

if has_component "web"; then
  echo "--- Packaging web SPA ---"
  mkdir -p "${OUT_DIR}/web"
  (cd "${REPO_ROOT}" && pnpm --filter movierecord-web build)
  tar -C "${REPO_ROOT}/apps/web/dist/manager/browser" -czf "${OUT_DIR}/web/movierecord-web-${VERSION}.tar.gz" .
fi

if has_component "agent"; then
  echo "--- Packaging Local Discovery Agent ---"
  mkdir -p "${OUT_DIR}/agent/windows-kit"
  (cd "${REPO_ROOT}/apps/agent" && mvn -B -DskipTests package)
  cp "${REPO_ROOT}/apps/agent/target/movierecord-agent.jar" "${OUT_DIR}/agent/movierecord-agent.jar"

  TMP_LINUX_DIR="$(mktemp -d)"
  bash "${REPO_ROOT}/apps/agent/packaging/build-installer.sh" \
    --server-url "http://localhost:4200" \
    --agent-name "movierecord-agent" \
    --output-dir "${TMP_LINUX_DIR}" \
    --with-systemd \
    --app-version "${VERSION}"
  tar -C "${TMP_LINUX_DIR}" -czf "${OUT_DIR}/agent/movierecord-agent-linux-${VERSION}.tar.gz" .
  rm -rf "${TMP_LINUX_DIR}"

  cp "${REPO_ROOT}/apps/agent/target/movierecord-agent.jar" "${OUT_DIR}/agent/windows-kit/movierecord-agent.jar"
  cp "${REPO_ROOT}/apps/agent/packaging/build-installer.ps1" "${OUT_DIR}/agent/windows-kit/build-installer.ps1"
  cp "${REPO_ROOT}/apps/agent/packaging/README.md" "${OUT_DIR}/agent/windows-kit/README.md"
fi

if has_component "deploy"; then
  echo "--- Packaging deployment manifests ---"
  mkdir -p "${OUT_DIR}/deploy/keycloak"
  cp "${REPO_ROOT}/deploy/compose.prod.yaml" "${OUT_DIR}/deploy/compose.prod.yaml"
  cp "${REPO_ROOT}/deploy/nginx.prod.conf" "${OUT_DIR}/deploy/nginx.prod.conf"
  cp "${REPO_ROOT}/deploy/.env.prod.example" "${OUT_DIR}/deploy/.env.prod.example"
  cp "${REPO_ROOT}/deploy/keycloak/movierecord-realm.prod.json" "${OUT_DIR}/deploy/keycloak/movierecord-realm.prod.json"
  cp "${REPO_ROOT}/scripts/install-local.sh" "${OUT_DIR}/deploy/install-local.sh"
  cp "${REPO_ROOT}/scripts/install-local.ps1" "${OUT_DIR}/deploy/install-local.ps1"
  cp "${REPO_ROOT}/scripts/db-backup-restore.sh" "${OUT_DIR}/deploy/db-backup-restore.sh"
fi

DOCKER_BUILT="false"
if has_component "docker" && [[ "${SKIP_DOCKER}" != "true" ]]; then
  if command -v docker >/dev/null 2>&1; then
    echo "--- Building Docker images ---"
    docker build -f "${REPO_ROOT}/Dockerfile" -t "movierecord-backend:${VERSION}" "${REPO_ROOT}"
    docker build -f "${REPO_ROOT}/Dockerfile.web" -t "movierecord-web:${VERSION}" "${REPO_ROOT}"
    DOCKER_BUILT="true"
  else
    echo "Warning: docker not found on PATH; skipping Docker image build."
  fi
fi

echo "--- Generating SHA256SUMS.txt and RELEASE_MANIFEST.json ---"
(
  cd "${OUT_DIR}"
  find . -type f ! -name 'SHA256SUMS.txt' | sort | xargs sha256sum > SHA256SUMS.txt
)

GIT_SHA="$(git -C "${REPO_ROOT}" rev-parse --short HEAD 2>/dev/null || echo 'unknown')"
GENERATED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
python3 - <<PY
import json
from pathlib import Path

out_dir = Path("${OUT_DIR}")
artifacts = sorted(
    str(p.relative_to(out_dir))
    for p in out_dir.rglob("*")
    if p.is_file() and p.name != "RELEASE_MANIFEST.json"
)
manifest = {
    "product": "MovieRecord",
    "version": "${VERSION}",
    "gitSha": "${GIT_SHA}",
    "generatedAt": "${GENERATED_AT}",
    "components": "${COMPONENTS}".split(","),
    "dockerImagesBuilt": "${DOCKER_BUILT}" == "true",
    "artifacts": artifacts,
}
(out_dir / "RELEASE_MANIFEST.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
PY

echo "=== Delivery complete: ${OUT_DIR} ==="
