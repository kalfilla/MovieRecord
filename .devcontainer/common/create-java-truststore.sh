#!/usr/bin/env bash
# Run as the normal development user; import only already validated public CAs.
# Usage: create-java-truststore.sh JDK_CACERTS CA_DIR OUTPUT
set -euo pipefail
jdk_store="$1"
ca_dir="$2"
output="$3"
[[ -r "$jdk_store" && -d "$ca_dir" ]] || { echo 'Java CA inputs missing.' >&2; exit 1; }
state_dir="$(dirname -- "$output")"
install -d -m 0700 "$state_dir"
store="$(mktemp "$state_dir/.java-cacerts.XXXXXXXX")"
trap 'rm -f -- "$store"' EXIT
cp -- "$jdk_store" "$store"
chmod 0600 "$store"
shopt -s nullglob
for cert in "$ca_dir"/*.crt; do
  alias="movierecord-$(basename "$cert" .crt)"
  env -u JAVA_TOOL_OPTIONS keytool -importcert -noprompt -trustcacerts \
    -keystore "$store" -storepass changeit -alias "$alias" -file "$cert" >/dev/null
done
mv -f -- "$store" "$output"
printf 'Java truststore ready: %s\n' "$output"
