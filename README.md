# ChatbotX on Railway

Files for a Railway template that runs [ChatbotX](https://github.com/ChatbotXIO/ChatbotX) 2.3.0, Community Edition.
This is an unofficial community template. ChatbotX is made by AhaChat LLC.

| Folder | What it does |
|---|---|
| `gateway/` | The only public service. Routes the app, live chat and files. |
| `builder/` | Official app image, plus first-run setup and a private first admin. |
| `worker/` | Official worker image. Waits until the tables exist. |
| `postgres/` | TimescaleDB image that works with a Railway volume. |

The other four services use public images directly. See `RAILWAY_SETTINGS.md`.

## Differences from the official Docker Compose file

- No `demo@example.com` login with a published password. The first admin gets a random one.
- One public address, with `/ws`, `/storage` and signed file links already routed.
- Every secret is generated for each deployment.
- Database, Redis and storage have no public address.
- The app version is pinned.
