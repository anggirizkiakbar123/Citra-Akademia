#!/bin/bash
# Menyalakan database dan OJS di http://localhost:8080. Tekan Ctrl+C untuk berhenti.
cd "$(dirname "$0")" || exit 1
M=/opt/homebrew/opt/mariadb/bin
PHP=/opt/homebrew/opt/php@8.3/bin/php
SOK=/tmp/citra-ojs-$(id -u).sock

if lsof -nP -iTCP:8080 -sTCP:LISTEN >/dev/null; then echo "Port 8080 sedang dipakai. OJS mungkin sudah menyala."; exit 1; fi
if lsof -nP -iTCP:3306 -sTCP:LISTEN >/dev/null; then echo "Port 3306 sedang dipakai."; exit 1; fi

"$M/mariadbd" --no-defaults --basedir=/opt/homebrew/opt/mariadb --datadir="$PWD/db" --port=3306 --bind-address=127.0.0.1 \
  --socket="$SOK" --pid-file="$PWD/db/ojs.pid" --log-error="$PWD/log/db.log" --character-set-server=utf8mb4 &
DB=$!
trap 'pkill -P $WEB 2>/dev/null; kill $WEB 2>/dev/null; kill $DB 2>/dev/null; wait $DB 2>/dev/null; echo "OJS berhenti."' EXIT
trap 'exit 0' INT TERM HUP
for _ in $(seq 60); do "$M/mariadb-admin" --no-defaults --socket="$SOK" ping >/dev/null 2>&1 && break; sleep .5; done

PHP_CLI_SERVER_WORKERS=4 "$PHP" -d memory_limit=512M -d upload_max_filesize=50M -d post_max_size=55M -d max_execution_time=120 \
  -S localhost:8080 -t aplikasi >>log/web.log 2>&1 &
WEB=$!
echo "OJS menyala di http://localhost:8080 (Ctrl+C untuk berhenti)"
wait $WEB
