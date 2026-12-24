# Server API

ASP.NET Core on .NET 10, one process. It serves the client from `wwwroot`, the API under `/api` and the bot webhook under `/bot`.

## Settings

Everything secret comes from the environment and is not stored in the repository.

| Variable | Meaning |
|---|---|
| `Telegram__BotToken` | bot token, the Mini App signature is checked against it |
| `Telegram__WebhookSecret` | webhook secret, Telegram sends it in the `X-Telegram-Bot-Api-Secret-Token` header |
| `ConnectionStrings__Default` | PostgreSQL connection string |
| `Moderation__AdminIds` | Telegram identifiers of administrators, separated by commas |
| `Database__MigrateOnStartup` | `true` to apply migrations when the server starts |

## Sign-in

Every `/api` request carries `Authorization: tma <initData>`, where `initData` is the Mini App launch string (`webApp.initData`). The server checks the HMAC-SHA256 signature made from the bot token and the age (24 hours). Without a valid signature the answer is 401.

The diary is invite-only. Administrators and people who are already in the database get in, everyone else gets 403 for every `/api` address except `POST /api/friends/accept`: a valid code creates the user.

## Limits

Both are counted per person, in memory, and answer 429:

- 240 requests a minute to `/api`;
- 30 files an hour sent for analysis, the app and the bot together. The bot answers in the chat and keeps the message.

A request body is at most 1 MB, file uploads have their own limits. A larger one gets 413.

Two changes of the same thing at once: one wins, the other gets 409. Text with a zero character gets 400.

## Profile and friends

- `GET /api/me`: `id`, `firstName`, `inviteCode`, `isAdmin`, `aiSimulated` (true while the AI is a fake, the client then marks its answers as samples). The first call creates an administrator's user.
- `GET /api/friends`: friends as `id` and `firstName`.
- `POST /api/friends/accept` with `{ "code": "..." }`: both people become friends, a new person becomes a member. Repeating changes nothing. An unknown code or one's own code: 404.
- `DELETE /api/friends/{id}`: ends the friendship from either side and replaces both invite codes, so links sent before stop working.

## Tea sessions

- `GET /api/evenings?limit=50&offset=0`: own sessions, newest first, at most 200 per page. Each has `about` (reference text or null) and `friends`: for a tea with the same name, each friend's latest `effects` and the latest `score` they gave (null if they never did). A friend's review text is never shared.
- `POST /api/evenings`: `teaId` of a known tea, or `newTeaName` and `newTeaType` (`Oolong`, `Green`, `Puer`, `Black`, `White`), `score` from 1 to 10 or null, `place` (`Home`, `Work`, `Friends`, `Road`), `time` (`Morning`, `Day`, `Evening`), `mood` of 8 numbers from 0 to 1, `effects` of 7 numbers from 0 to 1, `review`, `drankAt` (now by default, any time zone, stored as UTC), `draftId` (the bot draft this session comes from: it is removed and its photo moves to the session), `id` (a UUID chosen by the client, optional: sending the same one again updates that session, so a repeated save makes no second one; someone else's gives 409). A new tea is pending and visible to its author only. 201 with `id`, 400 for bad data, 404 for a foreign or unknown tea.
- `PUT /api/evenings/{id}`: `score`, `place`, `time`, `mood`, `effects`, `review`. Own sessions only, otherwise 404.
- `DELETE /api/evenings/{id}`: own sessions only, otherwise 404.

Mood axes in order: energetic, joyful, curious, cosy, tired, sad, irritated, anxious. Effect axes in order: energised, calmed, warmed, focused, made sleepy, lifted the mood, made nervous.

## Photos

Each session can have two JPEG photos up to 5 MB, `Package` and `Scene`. Only the owner can read them. A session lists the kinds it has in `photos`.

- `GET /api/evenings/{id}/photos/{kind}`: the file, or 404.
- `PUT /api/evenings/{id}/photos/{kind}` (multipart field `file`): adds or replaces. 400 for anything but a JPEG.
- `DELETE /api/evenings/{id}/photos/{kind}`: removes.
- `GET /api/drafts/{id}/photo`: the photo the bot saved with a draft (`hasPhoto`).

## Catalog and moderation

- `GET /api/catalog?text=&limit=50&offset=0`: confirmed teas and the user's own unconfirmed ones, at most 100 per page.
- `GET /api/moderation/teas`: pending teas, administrators only (403 otherwise).
- `POST /api/moderation/teas/{id}/approve`: the tea becomes public and gets its reference text.
- `POST /api/moderation/teas/{id}/reject`: the tea stays visible to its author only.

## Drafts

The uploaded file is analysed and not stored. The AI is a fake for now and always returns the same draft.

- `POST /api/drafts/photo` (multipart field `file`, up to 15 MB): tea name and type.
- `POST /api/drafts/voice` (multipart field `file`): score, place, time, mood, effects and the review in the person's words.
- `GET /api/drafts`: drafts the bot made for this user, newest first.
- `DELETE /api/drafts/{id}`: removes own draft.

## Bot

- `POST /bot/update`: Telegram webhook. Without the secret: 404.

The bot works in private chats only. It analyses a sent photo, voice message or video (the sound of a video is treated as voice), saves a draft (with the photo itself for a photo), answers in the chat and then deletes the sent message. A person without an invite gets a refusal, and nothing is downloaded. If no draft was made the message stays, so it can be sent again. The webhook answers 200 even then, so Telegram does not repeat the update; the failure is in the log. Telegram lets bots download files up to 20 MB. Audio and video are never stored.

## Run and check locally

```bash
docker run -d --name sipandtell-db -e POSTGRES_PASSWORD=local -e POSTGRES_DB=sipandtell -p 127.0.0.1:55432:5432 postgres:16
```

Start the server with `Telegram__BotToken=123456:local-development-token`, `Moderation__AdminIds=100`, `Database__MigrateOnStartup=true`, `ConnectionStrings__Default="Host=127.0.0.1;Port=55432;Database=sipandtell;Username=postgres;Password=local"` and `ASPNETCORE_URLS=http://127.0.0.1:5199`:

```bash
dotnet run --project SipAndTell.Server --no-launch-profile
```

```bash
python tools/api_check.py
```

The check needs an empty or throwaway database and adds its own people and teas. With the same `Telegram__WebhookSecret` on the server and `SIPANDTELL_WEBHOOK_SECRET` for the script it also checks the bot. If Windows refuses port 55432, take another one in both places.

New migration after a model change: `dotnet tool restore`, then `dotnet ef migrations add <Name> --project SipAndTell.Infrastructure --startup-project SipAndTell.Server --output-dir Migrations`.
