#!/usr/bin/env bash
set -euo pipefail

if (( $# > 1 )); then
  echo 'Usage: bash scripts/clean-workspace.sh [--apply]' >&2
  exit 2
fi
case "${1:-}" in
  '') apply=false ;;
  --apply) apply=true ;;
  -h|--help) echo 'Usage: bash scripts/clean-workspace.sh [--apply]'; exit 0 ;;
  *) echo 'Usage: bash scripts/clean-workspace.sh [--apply]' >&2; exit 2 ;;
esac

cd -- "$(dirname -- "$0")/.."
if [[ "$(git rev-parse --show-toplevel)" != "$(pwd -P)" ]]; then
  echo 'The script must be in a MovieRecord Git checkout.' >&2
  exit 1
fi

outputs=(
  apps/android-tv/build
  apps/agent/target
  apps/backend/target
  apps/web/.angular/cache
  apps/web/build
  apps/web/dist
  apps/web/coverage
  apps/web/test-results
  apps/web/playwright-report
  release/MovieRecord.jar
  artifacts/qr.png
  artifacts/web.png
)
removable=()
for output in "${outputs[@]}"; do
  path="$output"
  while [[ "$path" != . ]]; do
    if [[ -L "$path" ]]; then
      printf 'Refusing symbolic link: %s\n' "$path" >&2
      exit 1
    fi
    path="$(dirname -- "$path")"
  done
  [[ -e "$output" ]] || continue
  tracked="$(git ls-files -- "$output")"
  if [[ -n "$tracked" ]]; then
    printf 'Refusing output with tracked files: %s\n' "$output" >&2
    exit 1
  fi
  if [[ -d "$output" ]]; then
    protected="$(find "$output" -mindepth 1 \( -name .git -o -name node_modules -o -name .m2 -o -name .pnpm-store -o -name .gradle -o -name .tools \) -print -quit)"
    if [[ -n "$protected" ]]; then
      printf 'Refusing output containing protected data: %s\n' "$protected" >&2
      exit 1
    fi
  fi
  removable+=("$output")
done

for output in "${removable[@]}"; do
  if [[ "$apply" == true ]]; then
    rm -rf -- "$output"
    printf 'Removed %s\n' "$output"
  else
    printf 'Would remove %s\n' "$output"
  fi
done
if [[ "$apply" == true ]]; then
  for directory in release artifacts; do
    if [[ -d "$directory" && ! -L "$directory" ]]; then
      rmdir -- "$directory" 2>/dev/null || true
    fi
  done
fi
if (( ${#removable[@]} == 0 )); then
  echo 'No known generated outputs found.'
fi
