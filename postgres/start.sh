#!/bin/bash
set -euo pipefail
# Railway volumes belong to root; Postgres must own its data and not run as root.
mkdir -p "$PGDATA"
chown -R postgres:postgres "$(dirname "$PGDATA")"
chmod 700 "$PGDATA"
exec setpriv --reuid=postgres --regid=postgres --init-groups \
  env HOME=/home/postgres /docker-entrypoint.sh postgres \
  -c listen_addresses='*' \
  -c max_connections="${PG_MAX_CONNECTIONS:-300}" \
  -c shared_buffers="${PG_SHARED_BUFFERS:-256MB}"
