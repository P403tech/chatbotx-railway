ARG CHATBOTX_VERSION=2.3.0
FROM ghcr.io/chatbotxio/chatbotx-builder:${CHATBOTX_VERSION}
COPY setup.mjs /railway/setup.mjs
COPY start.sh /railway/start.sh
ENTRYPOINT ["/bin/sh", "/railway/start.sh"]
