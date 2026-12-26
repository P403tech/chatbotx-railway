#!/bin/sh
set -eu
# Order matters: storage and tables first, then the first admin, then the app
# (which promotes PLATFORM_ADMIN_EMAIL to super-admin when it starts).
export RUN_DB_MIGRATE=false
# Upstream's seed creates demo@example.com with a published password.
export RUN_DB_SEED=false
node /railway/setup.mjs wait
/usr/local/bin/docker-entrypoint.sh migrate
node /railway/setup.mjs init
exec /usr/local/bin/docker-entrypoint.sh serve
