#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  load|clean) ;;
  *) echo "Usage: bash scripts/dev-fixtures.sh load|clean" >&2; exit 2 ;;
esac
if [[ $# != 1 || "${SPRING_DATASOURCE_URL:-}" != jdbc:postgresql://db:5432/movierecord ||
      "${SPRING_DATASOURCE_USERNAME:-}" != movierecord || -z "${SPRING_DATASOURCE_PASSWORD:-}" ]]; then
  echo "Run inside the MovieRecord Dev Container with its development database configuration." >&2
  exit 2
fi

run_sql() {
  PGPASSWORD="$SPRING_DATASOURCE_PASSWORD" psql -X -w -v ON_ERROR_STOP=1 \
    --host=db --port=5432 --username=movierecord --dbname=movierecord
}

if [[ "$1" == load ]]; then
  run_sql <<'SQL'
INSERT INTO manager_film (id, title, release_year)
VALUES
    ('eb54310b-6457-4e98-b2a7-c7417c59701a', 'Synthetic Film: Northern Signal', 2021),
    ('eb54310b-6457-4e98-b2a7-c7417c59701b', 'Synthetic Film: Orchard Station', 2024)
ON CONFLICT (id) DO NOTHING;
SQL
else
  run_sql <<'SQL'
DELETE FROM manager_film
WHERE id IN ('eb54310b-6457-4e98-b2a7-c7417c59701a', 'eb54310b-6457-4e98-b2a7-c7417c59701b');
SQL
fi
