#!/usr/bin/env bash
# Copies the whole Neon database into the RDS one (voxio-db, AWS account "ci"), replacing
# what RDS holds, then checks every table's row count on both sides.
# Run it right before switching DATABASE_URL, with the site stopped, so nothing is lost:
#   bash scripts/db-to-rds.sh
# Passwords are read from .env and Secrets Manager and never printed.
set -euo pipefail

# The site runs on RDS since 2026-12-18: another copy would replace live data with old data.
echo "Stopped: the site already runs on RDS. Copying Neon over it would lose live data."
exit 1
cd "$(dirname "$0")/.."

B="${PG_BIN:-/c/Program Files/PostgreSQL/18/pgAdmin 4/runtime}"
HOST=voxio-db.ch2acoyqaz0v.ap-south-1.rds.amazonaws.com
SECRET='rds!db-69f52f64-dff7-46a0-94d7-e7c7e7308ab6'
DUMP="${TMPDIR:-/tmp}/neon-$(date +%Y%m%d-%H%M%S).dump"

SRC=$(grep '^DIRECT_URL=' .env | cut -d= -f2- | tr -d "\"'")
export PGPASSWORD
PGPASSWORD=$(aws --profile ci --region ap-south-1 secretsmanager get-secret-value --secret-id "$SECRET" --query SecretString --output text | python -c "import json,sys;print(json.load(sys.stdin)['password'])")
export PGSSLMODE=require
RDS=(-h "$HOST" -U voxio -d voxio)

echo "1/3 dump from Neon"
PGPASSWORD= "$B/pg_dump.exe" --format=custom --no-owner --no-acl --file "$DUMP" "$SRC"

echo "2/3 restore into RDS (replaces its tables)"
"$B/pg_restore.exe" --clean --if-exists --no-owner --no-acl --exit-on-error "${RDS[@]}" "$DUMP"

echo "3/3 compare row counts"
Q="select string_agg(format('%s=%s', table_name, (xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I.%I', table_schema, table_name), false, true, '')))[1]::text), E'\n' order by table_name) from information_schema.tables where table_schema='public' and table_type='BASE TABLE'"
A=$(PGPASSWORD= PGSSLMODE= "$B/psql.exe" "$SRC" -tAc "$Q")
R=$("$B/psql.exe" "${RDS[@]}" -tAc "$Q")
if [ "$A" = "$R" ]; then echo "All $(echo "$A" | wc -l) tables match."; else diff <(echo "$A") <(echo "$R"); echo "Counts differ: was the site still writing?"; exit 1; fi
echo "Dump kept at $DUMP"
