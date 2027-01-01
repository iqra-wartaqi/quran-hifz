#!/usr/bin/env bash
# يختبر ملفات supabase/ على PostgreSQL محلي مؤقت (لا يتصل بقاعدة الموقع). يحتاج postgres 15 أو أحدث.
set -euo pipefail
cd "$(dirname "$0")/../.."
BIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}
W=$(mktemp -d /tmp/qh-sql.XXXXXX); PORT=${PGPORT:-55432}; AS=""
if [ "$(id -u)" = 0 ]; then chown postgres "$W"; AS="setpriv --reuid=postgres --regid=postgres --clear-groups"; fi
$AS "$BIN/initdb" -D "$W/db" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
$AS "$BIN/pg_ctl" -D "$W/db" -o "-p $PORT -k $W -c listen_addresses=''" -l "$W/log" -w start >/dev/null
trap '$AS "$BIN/pg_ctl" -D "$W/db" -m immediate stop >/dev/null' EXIT
P="$BIN/psql -h $W -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$P -f tests/sql/stub.sql
for f in schema username-login fix-progress-read child-consent-and-delete child-consent-and-delete reader-volunteers child-consent-and-delete; do $P -f "supabase/$f.sql" >/dev/null 2>"$W/err" || { cat "$W/err"; exit 1; }; done
$P -f tests/sql/child-consent.test.sql 2>&1 >/dev/null | sed 's/^psql:[^ ]* NOTICE:  //'
echo "SQL: كل الفحوص نجحت"
