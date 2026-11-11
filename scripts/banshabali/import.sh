#!/usr/bin/env sh
# Copies the seed into a Banshabali web container and runs import_kaflesamaj.py there.
#   CONTAINER  web container to run in (default: banshabali_web-web-1, the local Kafle instance)
#   MODE       import (default) | undo
set -eu
CONTAINER="${CONTAINER:-banshabali_web-web-1}"
MODE="${MODE:-import}"
HERE="$(cd "$(dirname "$0")" && pwd)"
SEED="$HERE/../../content/seed"

docker exec "$CONTAINER" mkdir -p /tmp/kaflesamaj-seed
docker cp "$SEED/people.json" "$CONTAINER:/tmp/kaflesamaj-seed/people.json"
docker cp "$SEED/committees.json" "$CONTAINER:/tmp/kaflesamaj-seed/committees.json"
docker exec -i -e MODE="$MODE" "$CONTAINER" python manage.py shell < "$HERE/import_kaflesamaj.py"
