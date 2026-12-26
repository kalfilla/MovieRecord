#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-check}" in
  check) args=(--dry-run --set-exit-if-changed) ;;
  write) args=(--replace) ;;
  *) echo "Use check or write" >&2; exit 2 ;;
esac
version=1.35.0
hash=bfb7f9ead6cd328389bc2da53860443bc0e805dfd08cc889bfdf43b26cb2a6e8
cache="${XDG_CACHE_HOME:-$HOME/.cache}/movierecord"
jar="$cache/google-java-format-$version-all-deps.jar"
verify() { printf '%s  %s\n' "$hash" "$1" | sha256sum --check --status; }
if ! verify "$jar" 2>/dev/null; then
  mkdir -p "$cache"
  tmp=$(mktemp "$cache/download.XXXXXX")
  trap 'rm -f "$tmp"' EXIT
  curl -fsSL --retry 2 "https://repo.maven.apache.org/maven2/com/google/googlejavaformat/google-java-format/$version/google-java-format-$version-all-deps.jar" -o "$tmp"
  verify "$tmp" || { echo "Formatter checksum mismatch" >&2; exit 1; }
  mv "$tmp" "$jar"
fi
mapfile -d '' files < <(find apps/backend/src apps/agent/src -type f -name '*.java' ! -path '*/generated/*' -print0)
(("${#files[@]}")) || exit 0
if grep -nE '^[[:space:]]*import .*\.\*;' "${files[@]}"; then
  echo 'Expand wildcard imports first.' >&2
  exit 1
fi
java -jar "$jar" "${args[@]}" "${files[@]}"
