# Railway settings

Create eight services with exactly these names. The references depend on them.
Only **gateway** gets a public domain (port 8080).

## 1. gateway
Source: this repo, root directory `/gateway`. Healthcheck path: `/gateway-health`

```
PORT=8080
S3_BUCKET=chatbotx
BUILDER_UPSTREAM=${{builder.RAILWAY_PRIVATE_DOMAIN}}:3000
REALTIME_UPSTREAM=${{realtime.RAILWAY_PRIVATE_DOMAIN}}:1999
STORAGE_UPSTREAM=${{storage.RAILWAY_PRIVATE_DOMAIN}}:9000
```

## 2. builder
Source: this repo, root directory `/builder`. Healthcheck path: `/api/health`. The timeout variable below gives the database image time to download on the first install.

```
PLATFORM_ADMIN_EMAIL=            <- the customer fills this in (required)
INITIAL_ADMIN_PASSWORD=${{secret(24)}}
SMTP_SERVER=                     <- optional, smtps://user:password@host:465
SMTP_FROM=no-reply@example.com   <- change together with SMTP_SERVER
AUTH_DISABLE_SIGNUP=true
RAILWAY_HEALTHCHECK_TIMEOUT_SEC=1800
NEXT_PUBLIC_EDITION=community
HOSTNAME=::
PORT=3000
LOG_LEVEL=info
BETTER_AUTH_SECRET=${{secret(43, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/")}}=
ENCRYPTION_KEY=${{secret(64, "abcdef0123456789")}}
REALTIME_BROADCAST_SECRET=${{secret(64, "abcdef0123456789")}}
JAVASCRIPT_EXECUTOR_TOKEN=${{secret(64, "abcdef0123456789")}}
JAVASCRIPT_EXECUTOR_URL=http://${{javascript-executor.RAILWAY_PRIVATE_DOMAIN}}:3210
NEXT_PUBLIC_BUILDER_URL=https://${{gateway.RAILWAY_PUBLIC_DOMAIN}}
BETTER_AUTH_URL=https://${{gateway.RAILWAY_PUBLIC_DOMAIN}}
FORCE_PUBLIC_HTTPS=true
DATABASE_URL=postgresql://chatbotx:${{postgres.POSTGRES_PASSWORD}}@${{postgres.RAILWAY_PRIVATE_DOMAIN}}:5432/chatbotx
REDIS_URL=redis://default:${{redis.REDIS_PASSWORD}}@${{redis.RAILWAY_PRIVATE_DOMAIN}}:6379
S3_ENDPOINT=https://${{gateway.RAILWAY_PUBLIC_DOMAIN}}
STORAGE_INTERNAL_URL=http://${{storage.RAILWAY_PRIVATE_DOMAIN}}:9000
S3_BUCKET=chatbotx
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=${{storage.RUSTFS_ACCESS_KEY}}
S3_SECRET_ACCESS_KEY=${{storage.RUSTFS_SECRET_KEY}}
```

`ENCRYPTION_KEY` must never change after launch, or saved channel logins can't be read.

## 3. worker
Source: this repo, root directory `/worker`. No healthcheck.

```
BUILDER_INTERNAL_URL=http://${{builder.RAILWAY_PRIVATE_DOMAIN}}:3000
SCHEDULER_BUCKET_RANGE=0-255
PLATFORM_ADMIN_EMAIL=${{builder.PLATFORM_ADMIN_EMAIL}}
SMTP_SERVER=${{builder.SMTP_SERVER}}
SMTP_FROM=${{builder.SMTP_FROM}}
NEXT_PUBLIC_EDITION=${{builder.NEXT_PUBLIC_EDITION}}
LOG_LEVEL=${{builder.LOG_LEVEL}}
BETTER_AUTH_SECRET=${{builder.BETTER_AUTH_SECRET}}
BETTER_AUTH_URL=${{builder.BETTER_AUTH_URL}}
ENCRYPTION_KEY=${{builder.ENCRYPTION_KEY}}
REALTIME_BROADCAST_SECRET=${{builder.REALTIME_BROADCAST_SECRET}}
JAVASCRIPT_EXECUTOR_TOKEN=${{builder.JAVASCRIPT_EXECUTOR_TOKEN}}
JAVASCRIPT_EXECUTOR_URL=${{builder.JAVASCRIPT_EXECUTOR_URL}}
NEXT_PUBLIC_BUILDER_URL=${{builder.NEXT_PUBLIC_BUILDER_URL}}
FORCE_PUBLIC_HTTPS=${{builder.FORCE_PUBLIC_HTTPS}}
DATABASE_URL=${{builder.DATABASE_URL}}
REDIS_URL=${{builder.REDIS_URL}}
S3_ENDPOINT=${{builder.S3_ENDPOINT}}
S3_BUCKET=${{builder.S3_BUCKET}}
S3_REGION=${{builder.S3_REGION}}
S3_ACCESS_KEY_ID=${{builder.S3_ACCESS_KEY_ID}}
S3_SECRET_ACCESS_KEY=${{builder.S3_SECRET_ACCESS_KEY}}
```

## 4. realtime
Image: `ghcr.io/chatbotxio/chatbotx-realtime:2.3.0`. Healthcheck path: `/health`

```
PORT=1999
REALTIME_HOST=::
NEXT_PUBLIC_BUILDER_URL=${{builder.NEXT_PUBLIC_BUILDER_URL}}
REALTIME_BROADCAST_SECRET=${{builder.REALTIME_BROADCAST_SECRET}}
REDIS_URL=${{builder.REDIS_URL}}
```

## 5. javascript-executor
Image: `ghcr.io/chatbotxio/chatbotx-javascript-executor:2.3.0`. Healthcheck path: `/health`

```
PORT=3210
HOST=::
MAX_CONCURRENCY=2
JAVASCRIPT_EXECUTOR_TOKEN=${{builder.JAVASCRIPT_EXECUTOR_TOKEN}}
```

## 6. postgres
Source: this repo, root directory `/postgres`. Volume: `/home/postgres/pgdata`

```
PGDATA=/home/postgres/pgdata/data
POSTGRES_DB=chatbotx
POSTGRES_USER=chatbotx
POSTGRES_PASSWORD=${{secret(32)}}
TIMESCALEDB_TELEMETRY=off
```

## 7. redis
Image: `redis:8.8.0-alpine`. Volume: `/data`

```
REDIS_PASSWORD=${{secret(32)}}
```
Start command:
```
/bin/sh -c 'export SKIP_DROP_PRIVS=1; exec docker-entrypoint.sh redis-server --bind "* -::*" --requirepass "$REDIS_PASSWORD" --appendonly yes --dir /data'
```
Keep `docker-entrypoint.sh`: it loads the Bloom filter module. Without it, active contacts are never counted.

## 8. storage
Image: `rustfs/rustfs:1.0.0-beta.8`. Volume: `/data`. Start command: leave empty first.

```
RAILWAY_RUN_UID=0
RUSTFS_ACCESS_KEY=${{secret(20)}}
RUSTFS_SECRET_KEY=${{secret(40)}}
RUSTFS_CONSOLE_ENABLE=false
```
