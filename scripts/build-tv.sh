#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
pnpm install --frozen-lockfile
pnpm --filter movierecord-web run build
(cd apps/backend && mvn -B clean package)
mkdir -p release
cp apps/backend/target/MovieRecord.jar release/
