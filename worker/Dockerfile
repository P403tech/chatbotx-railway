ARG CHATBOTX_VERSION=2.3.0
FROM ghcr.io/chatbotxio/chatbotx-worker:${CHATBOTX_VERSION}
COPY wait.mjs /railway/wait.mjs
ENTRYPOINT ["tini", "--", "/bin/sh", "-c", "node /railway/wait.mjs && exec /usr/local/bin/docker-entrypoint.sh worker standalone"]
