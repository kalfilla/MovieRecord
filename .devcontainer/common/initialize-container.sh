#!/usr/bin/env bash
# Called whenever the selected profile starts.
# Never installs project dependencies or modifies .codex credentials.
set -euo pipefail
sudo -n /usr/local/lib/movierecord/sync-system-ca.sh

# Build a per-container truststore from the JDK's normal truststore plus custom
# host roots. Don't replace SDKMAN's JDK cacerts or mutate a shared user mount.
if command -v java >/dev/null && command -v keytool >/dev/null; then
  java_bin="$(readlink -f "$(command -v java)")"
  jdk_home="$(dirname "$(dirname "$java_bin")")"
  /usr/local/lib/movierecord/create-java-truststore.sh \
    "$jdk_home/lib/security/cacerts" \
    /usr/local/share/ca-certificates/movierecord-host \
    "$HOME/.local/share/movierecord/java-cacerts"
fi
printf 'TLS trust initialized. No credentials or dependency installation performed.\n'

# The provider imports its realm after PostgreSQL provisioning completes.
curl --fail --silent --show-error --output /dev/null \
  --retry 30 --retry-all-errors --retry-delay 2 --max-time 5 \
  "$OIDC_HEALTHCHECK_URL"

# Create missing development accounts and retain existing passwords and roles.
if ! python3 /workspaces/MovieRecord/scripts/provision-manager-dev.py; then
  printf '%s\n' 'WARNING: Manager development accounts could not be provisioned.' >&2
  printf '%s\n' 'See docs/development/devcontainers.md for existing Keycloak volumes.' >&2
fi
