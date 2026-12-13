#!/bin/bash
# Re-applies the dev seed (backend/src/main/resources/db/seed/V2__seed_dev_data.sql)
# against the local dev database. Flyway migrations run once per database, so the
# script removes the V2 history row; the next app start with the dev profile
# re-runs the seed and re-bases every show date on the current day.
#
# Usage: ./reseed-dev.sh
# Then:  ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

set -euo pipefail

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-root}"
DB_NAME="${DB_NAME:-bookShow}"
export MYSQL_PWD="${MYSQL_PWD:-next24@yrM}"

mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" "$DB_NAME" <<'SQL'
DELETE FROM show_seats;
DELETE FROM shows;
DELETE FROM movies;
DELETE FROM theatres;
DELETE FROM customers;
DELETE FROM flyway_schema_history WHERE version = '2';
SQL

echo "Seed history cleared. Start the backend with:"
echo "  cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev"
