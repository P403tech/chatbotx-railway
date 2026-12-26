# TimescaleDB and pgvector are both required, so Railway's own Postgres won't do.
FROM timescale/timescaledb-ha:pg18.4-ts2.27.2-all
USER root
COPY start.sh /railway/start.sh
ENTRYPOINT ["/bin/bash", "/railway/start.sh"]
