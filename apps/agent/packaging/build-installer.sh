#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AGENT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
POM_PATH="${AGENT_DIR}/pom.xml"
JAR_SOURCE="${AGENT_DIR}/target/movierecord-agent.jar"

SERVER_URL=""
AGENT_NAME="$(hostname -s 2>/dev/null || hostname || echo "movierecord-linux-agent")"
PAIRING_TOKEN=""
OUTPUT_DIR="dist"
WITH_SYSTEMD=false
WITH_JPACKAGE=false
APP_VERSION="0.1.0"

usage() {
  cat <<EOF
Usage: $(basename "$0") --server-url URL [options]

Options:
  --server-url URL      Required MovieRecord Manager server URL.
  --agent-name NAME     Agent display name (default: hostname).
  --pairing-token TOKEN Optional one-time pairing token to write into agent.ini.
  --output-dir DIR      Output directory for packaged artifacts (default: dist).
  --with-systemd        Generate a systemd --user unit file (movierecord-agent.service).
  --with-jpackage       Invoke jpackage if available to build a native Linux package.
  --app-version VER     Application version for jpackage (default: ${APP_VERSION}).
  -h, --help            Show this help message.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --server-url)
      SERVER_URL="${2:-}"
      shift 2
      ;;
    --agent-name)
      AGENT_NAME="${2:-}"
      shift 2
      ;;
    --pairing-token)
      PAIRING_TOKEN="${2:-}"
      shift 2
      ;;
    --output-dir)
      OUTPUT_DIR="${2:-}"
      shift 2
      ;;
    --with-systemd)
      WITH_SYSTEMD=true
      shift
      ;;
    --with-jpackage)
      WITH_JPACKAGE=true
      shift
      ;;
    --app-version)
      APP_VERSION="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Error: Unknown option '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ -z "${SERVER_URL}" ]]; then
  echo "Error: --server-url is required." >&2
  usage >&2
  exit 1
fi

if [[ -z "${AGENT_NAME}" ]]; then
  AGENT_NAME="movierecord-linux-agent"
fi

if [[ ! -f "${JAR_SOURCE}" ]]; then
  if ! command -v mvn >/dev/null 2>&1; then
    echo "Error: '${JAR_SOURCE}' not found and 'mvn' is not available on PATH." >&2
    exit 1
  fi
  echo "Building shaded agent JAR..."
  mvn -f "${POM_PATH}" package -DskipTests
fi

if [[ ! -f "${JAR_SOURCE}" ]]; then
  echo "Error: Expected shaded JAR not found at '${JAR_SOURCE}'." >&2
  exit 1
fi

mkdir -p "${OUTPUT_DIR}"
ABS_OUTPUT_DIR="$(cd "${OUTPUT_DIR}" && pwd)"

cp -f "${JAR_SOURCE}" "${ABS_OUTPUT_DIR}/movierecord-agent.jar"

# Write pre-configured agent.ini with owner-only permissions (never echo token)
INI_PATH="${ABS_OUTPUT_DIR}/agent.ini"
(
  umask 077
  {
    echo "[agent]"
    echo "# MovieRecord Local Discovery Agent configuration"
    echo "port = 4820"
    echo "allow_mutations = false"
    echo "server_url = ${SERVER_URL}"
    echo "name = ${AGENT_NAME}"
    if [[ -n "${PAIRING_TOKEN}" ]]; then
      echo "token = ${PAIRING_TOKEN}"
    fi
  } > "${INI_PATH}"
)
chmod 600 "${INI_PATH}"

if [[ -n "${PAIRING_TOKEN}" ]]; then
  echo "Warning: token written to ${INI_PATH} (mode 600). Handle as sensitive." >&2
fi

# Create launcher script
LAUNCHER_PATH="${ABS_OUTPUT_DIR}/movierecord-agent.sh"
cat > "${LAUNCHER_PATH}" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec java -jar "${SCRIPT_DIR}/movierecord-agent.jar" --config "${SCRIPT_DIR}/agent.ini" "$@"
EOF
chmod 755 "${LAUNCHER_PATH}"

# Optional systemd --user unit file
if [[ "${WITH_SYSTEMD}" == true ]]; then
  SERVICE_PATH="${ABS_OUTPUT_DIR}/movierecord-agent.service"
  cat > "${SERVICE_PATH}" <<EOF
# Install and enable with:
#   mkdir -p ~/.config/systemd/user
#   cp "${SERVICE_PATH}" ~/.config/systemd/user/movierecord-agent.service
#   systemctl --user daemon-reload
#   systemctl --user enable --now movierecord-agent.service

[Unit]
Description=MovieRecord Local Discovery Agent (headless)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${ABS_OUTPUT_DIR}
ExecStart=${LAUNCHER_PATH} --headless
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
EOF
  echo "Generated systemd user unit: ${SERVICE_PATH}"
fi

# Optional jpackage native bundle
if [[ "${WITH_JPACKAGE}" == true ]]; then
  if command -v jpackage >/dev/null 2>&1; then
    STAGING_DIR="$(mktemp -d)"
    trap 'rm -rf "${STAGING_DIR}"' EXIT
    cp -f "${ABS_OUTPUT_DIR}/movierecord-agent.jar" "${STAGING_DIR}/movierecord-agent.jar"
    cp -f "${INI_PATH}" "${STAGING_DIR}/agent.ini"
    chmod 600 "${STAGING_DIR}/agent.ini"

    JPACKAGE_DEST="${ABS_OUTPUT_DIR}/jpackage"
    mkdir -p "${JPACKAGE_DEST}"
    echo "Running jpackage (version ${APP_VERSION})..."
    jpackage \
      --type app-image \
      --name "movierecord-agent" \
      --app-version "${APP_VERSION}" \
      --vendor "MovieRecord" \
      --description "MovieRecord Local Discovery Agent" \
      --input "${STAGING_DIR}" \
      --main-jar "movierecord-agent.jar" \
      --main-class "kalfilla.movierecord.agent.AgentApplication" \
      --dest "${JPACKAGE_DEST}" \
      --arguments "--config" \
      --arguments '$APPDIR/agent.ini'
    echo "jpackage output created in: ${JPACKAGE_DEST}"
  else
    echo "Warning: --with-jpackage requested, but 'jpackage' was not found on PATH; skipping." >&2
  fi
fi

echo "Packaged Linux agent artifacts in: ${ABS_OUTPUT_DIR}"
echo "  - ${ABS_OUTPUT_DIR}/movierecord-agent.jar"
echo "  - ${INI_PATH} (mode 600)"
echo "  - ${LAUNCHER_PATH}"
