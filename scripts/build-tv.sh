#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
(cd apps/web && npm ci --ignore-scripts && npm run build)
(cd apps/backend && mvn -B clean package)
mkdir -p release
cp apps/backend/target/MovieRecord.jar release/
