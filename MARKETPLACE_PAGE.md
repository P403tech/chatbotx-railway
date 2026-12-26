# Deploy and Host ChatbotX on Railway

ChatbotX is an open-source ManyChat alternative. Build chatbots with a visual editor and answer WhatsApp, Messenger, Instagram, TikTok, Telegram, email and website chat from one shared inbox. This is an unofficial community template that runs the free Community Edition.

## About Hosting ChatbotX

ChatbotX needs an app, a background worker, a live-update server, a script runner, TimescaleDB with pgvector, Redis and file storage, plus a router in front. This template sets up and connects all of them.

It also changes two unsafe defaults: there is no demo login with a published password, and every secret is generated just for you. Only one service is public.

**To sign in**
1. Enter your email in `PLATFORM_ADMIN_EMAIL` and deploy.
2. Wait for the **builder** service to show as active. The first start sets up the database. This can take 15 minutes or more, because the database image is large.
3. Open the **gateway** address. Sign in with your email and the `INITIAL_ADMIN_PASSWORD` value from the **builder** variables.
4. Change your password in the app.

**Email:** add `SMTP_SERVER` and `SMTP_FROM` to send password resets and team invitations. Without them, those emails are not sent.

**Channels:** WhatsApp, Messenger, Instagram and TikTok need your own developer app with Meta or TikTok, and may need their approval.

## Common Use Cases

- Answer customer messages from several channels in one inbox
- Automate replies, lead collection and follow-ups with a visual flow builder
- Run an AI assistant with your own AI provider key

## Dependencies for ChatbotX Hosting

- A Railway plan that allows eight services and three volumes
- A Meta or TikTok developer app for those channels
- An email (SMTP) account, recommended

### Deployment Dependencies

- [ChatbotX source code](https://github.com/ChatbotXIO/ChatbotX)
- [ChatbotX documentation](https://chatbotx.io/docs)

### Implementation Details

- App version 2.3.0, pinned
- Uploaded files are stored on a Railway volume. Files under `public/` can be read by anyone with the link; other files need a signed link.
- WhatsApp voice calls inside the app need a separate TURN server, which is not included.
- Scripts written inside flows run in a separate service. Railway has no way to cut that service off from the project's private network, so only let people you trust edit flows.
- Known ChatbotX 2.3.0 bugs: pictures sent by website chat visitors do not arrive, and website chat contacts are missing from the New Contacts count.
- Paid Enterprise features are not included. They need a licence from ChatbotX.
- Back up the **postgres** and **storage** volumes, and never change `ENCRYPTION_KEY`.

## Why Deploy ChatbotX on Railway?

You get a private copy of ChatbotX without managing a server. Pay for the resources it uses, add your own domain, and scale each service when you need to.
