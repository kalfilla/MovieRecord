#!/usr/bin/env bash
# Read-only environment preflight; no credentials printed, no dependency installs.
# Usage: bash scripts/check-devcontainer.sh [--network]
set -u
network="${1:-}"
[[ $# -le 1 && ( -z "$network" || "$network" == --network ) ]] || exit 2
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)" || exit 1
cd -- "$root" || exit 1
failures=0
warnings=0
check() {
  local label="$1"; shift
  if "$@"; then printf 'PASS: %s\n' "$label"
  else printf 'FAIL: %s\n' "$label" >&2; failures=$((failures+1)); fi
}
warn_check() {
  local label="$1"; shift
  if "$@"; then printf 'PASS: %s\n' "$label"
  else printf 'WARN: %s\n' "$label" >&2; warnings=$((warnings+1)); fi
}
no_socket() { [[ ! -S /var/run/docker.sock && ! -S /run/docker.sock && -z "${DOCKER_HOST:-}" ]]; }
codex_home_ready() { [[ "${CODEX_HOME:-}" == "$HOME/.codex" && -d "$CODEX_HOME" && -w "$CODEX_HOME" ]] && findmnt -rn -M "$CODEX_HOME" >/dev/null; }
ca_readonly() { findmnt -n -o OPTIONS -M /tmp/host-ca-certificates | tr ',' '\n' | grep -qx ro; }
ssh_readonly() { findmnt -n -o OPTIONS -M /home/vscode/.ssh | tr ',' '\n' | grep -qx ro; }
ca_env() {
  local var
  for var in CODEX_CA_CERTIFICATE SSL_CERT_FILE NODE_EXTRA_CA_CERTS REQUESTS_CA_BUNDLE CURL_CA_BUNDLE GIT_SSL_CAINFO; do
    [[ "${!var:-}" == /etc/ssl/certs/ca-certificates.crt ]] || return 1
  done
  [[ -s /etc/ssl/certs/ca-certificates.crt ]]
}
secure_tls_settings() {
  [[ "${NODE_TLS_REJECT_UNAUTHORIZED:-}" != 0 && "${PYTHONHTTPSVERIFY:-}" != 0 && -z "${GIT_SSL_NO_VERIFY:-}" ]] && [[ "$(git config --type=bool --get http.sslVerify 2>/dev/null || true)" != false ]]
}
certs_trusted() {
  local cert
  shopt -s nullglob
  local certs=(/usr/local/share/ca-certificates/movierecord-host/*.crt)
  for cert in "${certs[@]}"; do
    openssl verify -partial_chain -CAfile /etc/ssl/certs/ca-certificates.crt "$cert" >/dev/null || return 1
  done
  printf 'Custom CA entries checked: %s\n' "${#certs[@]}"
}
java_version() { java -version 2>&1 | grep -E 'version "21([."]|$)'; }
node_version() { [[ "$(node -p 'process.versions.node.split(".")[0]')" == 22 ]]; }
java_trust() {
  local store="$HOME/.local/share/movierecord/java-cacerts" cert alias
  [[ -s "$store" && "${JAVA_TOOL_OPTIONS:-}" == *"-Djavax.net.ssl.trustStore=$store"* ]] || return 1
  env -u JAVA_TOOL_OPTIONS keytool -list -keystore "$store" -storepass changeit >/dev/null 2>&1 || return 1
  shopt -s nullglob
  for cert in /usr/local/share/ca-certificates/movierecord-host/*.crt; do
    alias="movierecord-$(basename "$cert" .crt)"
    env -u JAVA_TOOL_OPTIONS keytool -list -keystore "$store" -storepass changeit -alias "$alias" >/dev/null 2>&1 || return 1
  done
}
ssh_ready() { [[ -n "${SSH_AUTH_SOCK:-}" && -S "$SSH_AUTH_SOCK" ]] && ssh-add -l >/dev/null 2>&1; }
git_root() { [[ "$(git rev-parse --show-toplevel)" == "$root" ]]; }
printf 'MovieRecord workspace %s\n' "$root"
check "Expected container workspace" test "$root" = /workspaces/MovieRecord
check "Normal user (non-root)" test "$(id -u)" != 0
check "Git version" git --version
check "Git root" git_root
check "No default Docker socket/DOCKER_HOST" no_socket
check "Shared Codex home is writable (credentials not read)" codex_home_ready
check "Host CA mount is read-only" ca_readonly
check "Host SSH mount is read-only" ssh_readonly
check "CA environment variables and bundle" ca_env
check "Managed CAs trusted by system bundle" certs_trusted
check "No common insecure TLS overrides" secure_tls_settings
warn_check "SSH agent forwarded and at least one key loaded" ssh_ready
check "GitHub CLI installed" gh --version
check "Python TOML support" python3 -c 'import sys,tomllib; print(sys.version.split()[0])'
check "Bubblewrap available (not runtime sandbox validation)" bwrap --version
check "Media tools" sh -c 'ffmpeg -version >/dev/null && mediainfo --Version'
check "PostgreSQL client" psql --version
check "Java 21" java_version
check "Maven" mvn -version
check "Java truststore and custom CA aliases" java_trust
check "Node 22" node_version
check "pnpm" pnpm --version
pnpm_store_ready() {
  local store_path
  store_path="$(pnpm store path)" || return 1
  [[ "$store_path" == "$HOME/.local/share/movierecord-pnpm/store/"* ]]
}
check "pnpm resolves to the shared store" pnpm_store_ready
check "Maven home mount" findmnt -rn -M "$HOME/.m2"
check "pnpm user data mount" findmnt -rn -M "$HOME/.local/share/movierecord-pnpm"
check "PostgreSQL ready" pg_isready -h db -d movierecord
check "Keycloak realm ready" curl --fail --silent --show-error --output /dev/null --max-time 10 "$OIDC_ISSUER/.well-known/openid-configuration"
check "Dev Container configuration consistency" python3 scripts/check-devcontainer-config.py
check "Native agent structural checks" python3 scripts/check-codex-agents.py
check "Git state (reported only)" git --no-optional-locks status --short
if [[ "$network" == --network ]]; then
  # Unaided HTTPS: no auth headers, no saved tokens; any HTTP response proves a
  # TLS connection if curl exits 0. No request in the default preflight.
  check "OpenAI HTTPS connection (curl; no credentials)" curl --silent --show-error --output /dev/null --connect-timeout 10 --max-time 20 https://api.openai.com/
  check "GitHub HTTPS connection (curl; no credentials)" curl --silent --show-error --output /dev/null --connect-timeout 10 --max-time 20 https://github.com/
    check "npm registry TLS (Node; no credentials)" node -e 'const r=require("https").get("https://registry.npmjs.org/",s=>{s.resume();s.on("end",()=>console.log("HTTP",s.statusCode));}); r.setTimeout(15000,()=>r.destroy(new Error("timeout")));r.on("error",e=>{console.error(e.message);process.exitCode=1;});'
fi
printf '\nErrors: %s | Warnings: %s\n' "$failures" "$warnings"
(( failures == 0 )) || exit 1
echo 'PASS: preflight only. Codex OAuth, sandbox and real subagent execution require live validation.'
