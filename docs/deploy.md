# Putting the app into Telegram

Nothing here has been run against real Telegram yet. The container build was checked locally on 24 December 2026 with a throwaway database: the end-to-end check passed, and an invite was accepted in the built client.

## What is needed first

| What | Why |
|---|---|
| A machine with Docker, always on | one app container and one PostgreSQL container |
| A domain pointing to it | Telegram opens Mini Apps over HTTPS only |
| The bot name | it is built into the client for invite links, a change needs a rebuild |
| The bot token | typed into `.env` on the server and nowhere else |
| Your Telegram id | without an administrator nobody can get in |
| An AI model and its key | not needed for the first friends: the AI is simulated and the app says so |

## 1. Create the bot

1. In [@BotFather](https://t.me/BotFather): `/newbot`, keep the token private.
2. Set up the main Mini App (`/mybots` → the bot → Bot Settings → Configure Mini App) with your HTTPS address. Invite links use `https://t.me/<bot>?startapp=<code>`, which needs the main Mini App.
3. Optionally set the menu button to the same address.

## 2. Server

You need a machine with Docker and a domain with HTTPS. Put a reverse proxy (Caddy, nginx) in front of port 8080. Uploads are up to 15 MB: nginx needs `client_max_body_size 15m;` (its default is 1 MB), Caddy has no limit by default. The whole Caddy configuration, the certificate is issued by itself:

```
your.domain {
    reverse_proxy 127.0.0.1:8080
}
```

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Value |
|---|---|
| `SIPANDTELL_BOT_TOKEN` | token from BotFather |
| `SIPANDTELL_WEBHOOK_SECRET` | any long random string |
| `SIPANDTELL_DB_PASSWORD` | database password, letters and digits only: it is put into a connection string |
| `SIPANDTELL_ADMIN_IDS` | your Telegram id, required (you can see it with @userinfobot); several are separated by commas |
| `SIPANDTELL_BOT_USERNAME` | bot user name without `@` |
| `SIPANDTELL_PUBLIC_URL` | `https://your.domain` |

```bash
docker compose up --build -d
```

Database migrations are applied when the app starts.

## 3. Webhook

With the same variables in the environment:

```bash
python tools/set_webhook.py
```

## 4. Check

- Open the app yourself first: you are the administrator, so you get in without an invite.
- Send `/start` to the bot: it answers with a button that opens the diary.
- Send a photo or a voice message: the bot answers, deletes your message, and a draft appears in the diary. The analysis is simulated until a real AI model is connected.
- From a second account, open the bot before any invite: the app must say "Дневник по приглашению".
- Open "Friends", send the invite link to that account: the diary opens and you are friends.
- On a phone: camera, gallery, voice recording, vibration, the Back button, both themes, the keyboard in the form.

## Backups

The data, photos included, is in the `db-data` Docker volume. Back it up:

```bash
docker compose exec -T db pg_dump -U sipandtell sipandtell > backup.sql
```

Restore into an empty database, before the app has started and created its tables (`docker compose up -d db` starts the database alone):

```bash
docker compose exec -T db psql -U sipandtell sipandtell < backup.sql
```

`docker compose down -v` deletes the volume with all the data. Without `-v` the data stays.

## Known limits

- Every member can invite others, not only the administrator. A friend removed from the list stays a member: there is no button to take access away.
- Limits per person: 240 requests a minute and 30 analysed files an hour. The counters live in memory and start again when the app restarts.
- The AI is simulated: it returns the same draft for every file, and the app and the bot say so. The reference text of a tea is saved when the tea is approved, so teas approved now keep the sample text after a real AI is connected.
