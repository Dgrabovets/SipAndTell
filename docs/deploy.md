# Putting the app into Telegram

Nothing here has been run against real Telegram yet. These are the steps to do it.

## 1. Create the bot

1. In [@BotFather](https://t.me/BotFather): `/newbot`, keep the token private.
2. Set up the main Mini App (`/mybots` → the bot → Bot Settings → Configure Mini App) with your HTTPS address. Invite links use `https://t.me/<bot>?startapp=<code>`, which needs the main Mini App.
3. Optionally set the menu button to the same address.

## 2. Server

You need a machine with Docker and a domain with HTTPS. Put a reverse proxy (Caddy, nginx) in front of port 8080. Uploads are up to 15 MB: nginx needs `client_max_body_size 15m;` (its default is 1 MB), Caddy has no limit by default.

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Value |
|---|---|
| `SIPANDTELL_BOT_TOKEN` | token from BotFather |
| `SIPANDTELL_WEBHOOK_SECRET` | any long random string |
| `SIPANDTELL_DB_PASSWORD` | database password |
| `SIPANDTELL_ADMIN_IDS` | your Telegram id (you can see it with @userinfobot) |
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

- Send `/start` to the bot: it answers with a button that opens the diary.
- Send a photo or a voice message: the bot answers, deletes your message, and a draft appears in the diary. The analysis is simulated until a real AI model is connected.
- Open "Friends", send the invite link to a second account.

## Backups

The data, photos included, is in the `db-data` Docker volume. Back it up with `docker compose exec db pg_dump -U sipandtell sipandtell`.

## Known limits

- Anyone who finds the bot can use it. There is no allow list and no rate limit.
- The AI is a fake: it returns the same draft for every file.
