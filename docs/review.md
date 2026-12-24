# Review list, 24 December 2026

The design questions are closed: on 24 December 2026 the owner chose variant A in all nine questions of [design-review.html](design-review.html). What is left below is behaviour, hosting and checks.

**Check** means: open it and confirm it behaves as described. **Decide** means: your choice is needed.

## How to open it

Demo, no server: `npm --prefix web ci`, then `npm --prefix web run dev`, window about 375x812. With a local server: [api.md](api.md). In Telegram: [deploy.md](deploy.md).

## Security review, 24 December 2026

Read: the whole server, the client's data layer and main screens, the container, CI, dependencies and the git history. Suspicions were tried on a running server with a throwaway PostgreSQL.

Fixed:

- High: any member could save a tea of the type `"Black, White"`. The value has no name, so the administrator's moderation list, and with it their whole app, answered 500. After an approval it would have been everyone's catalog. The time of day had the same hole, but it could break only the sender's own diary.
- Medium: the webhook read a body of up to 28 MB before checking its secret, so a stranger could load the server. Now a body is at most 1 MB, uploads keep their own limits.
- Low: a zero character in a text and two identical requests at once gave 500, now 400 and 409.
- Low: every SQL query was logged and container logs grew without a limit. Now only problems are logged, 30 MB per container.
- The "I drank" form closed by accident opens again with everything that was in it, until the app is closed. A save repeated after a lost answer updates the same session instead of making a second one.
- Low: `X-Content-Type-Options: nosniff` on every answer, `.env*` files of any folder stay out of the image build.

Found in order: the Telegram signature check, foreign sessions, drafts and photos, invite codes, moderation rights, no raw HTML in the client, no known vulnerable packages, no secrets in the history.

Still open, most important first:

1. No automatic backup.
2. A person cannot delete their account and data.
3. MediatR 14 needs a licence key in production. The vendor's site offers a free one for individuals, renewed yearly. Without it the app works and writes a warning.
4. There is no Content-Security-Policy: it has to be tried in real Telegram first.

Decided by the owner on 24 December 2026: the administrator gets no screen for taking access away. Everyone has their own circle, and a stranger who is not a friend sees nobody's ratings. Removing a friend already hides the ratings and replaces both invite links.

## New in the fourth stage

- Check: a person without an invite sees "Дневник по приглашению", in the bot too.
- Check: charts for two weeks, a month and all time; the effect of two teas in the catalog.
- Check: the form and the bot say that the AI is not connected.
- Decided by Claude («решил сам»), easy to change: invite-only entry, every member can invite; 240 requests a minute and 30 files an hour per person; outside Telegram the built app does not open the demo.
- Decided: a removed friend keeps their own diary.

## New in the third stage

- Check: add both photos to a session, see them in the details, remove one in an edit. On a phone: camera and gallery, an iPhone photo.
- Check: the bot keeps a sent photo, and it appears in the draft and then in the session.
- Check: a tea in the catalog shows its effect; the effect card in charts; the shared text.
- Check: Telegram's Back button with the delete question open closes only the question.
- Decide: the level names. Is "Первые заварки, Любопытный, Знаток, Хранитель чайника, Мастер чаепитий" good?
- Decide: should friends see your photos? Today they do not. Recommendation: keep them private until someone asks.
- Decide: removing a friend now replaces both invite links, so links sent earlier stop working. Keep it?
- Decide: "Общих чаёв" on the friends screen counts teas, not sessions. Keep it?
- Decide: the ideas that wait for you are listed in [PLAN.md](../PLAN.md).

## Interface

### 1. Diary

- Check: cards and day groups; the week summary; the calendar (month switch, "today" button, cups of a day); swipe to edit and delete; sound switch.
- Check (new): skeleton cards while loading and the "retry" block. Visible with a server only; stop the server to see the error.
- Check (new): the empty diary text.

### 2. Session details

- Check: mood radar motion per mood; friends' score scale; "Effect" tab (both modes); "About the tea" tab.
- Check (new): the review block is hidden when there is no review; "again", "edit", "share", "delete".
- Decide: the sample "About the tea" texts are written by hand. Keep them for the demo?

### 3. "I drank" form

- Check: photo and video open the camera; voice records on a real phone (tap, talk, tap); fields marked "Пример" ("ИИ" with a real model); saving without a score; the tea cannot be changed while editing.

### 4. Friends

- Check (new, server): the list, comparison bars, "remove" with a second tap, accepting an invite link.
- Decide: friends see your score and effects for a tea of the same name, never your review. Keep this rule?

### 5. Catalog and moderation

- Check: search and type filter; the tea sheet; "drink this tea".
- Decide: approving a tea that already exists merges the two. A rejected tea stays visible to its author. Keep both?

### 6. Charts

- Check: sessions by day or by month, scores by type, mood map, time and place, you and friends.
- Decide: are these the right blocks?

### 7. Bot drafts

- Check: dashed cards on top of the diary, tap to open, cross to remove.

### 8. Phone behaviour

- Check inside Telegram: haptics on save and delete, the Back button, safe areas, speed of the blur on your phone.

## Logic and everything else

### 9. Bot

- Check with a real bot: `/start` shows the button; a photo, voice or video gets an answer, the message is deleted, a draft appears.
- Decide: on failure the message stays in the chat. Bot texts are in `BotUpdateHandler.cs`.

### 10. Access and privacy

- Checked by tests: foreign sessions and drafts are never returned; ratings need friendship; moderation needs admin rights; launch data older than 24 hours is rejected.
- Done as recommended: invite-only entry and limits per person.

### 11. AI

- Everything AI is simulated.
- Decide: the provider. Recommendation: Whisper for speech (you already use it in Steward.Reels) and one model with vision for the photo, the story split and the tea reference. Keys stay in the environment.
- Decide: take only the sound from video (now), or also a few frames for the package.

### 12. Data and hosting

- Check: `python tools/api_check.py` against your server.
- Decide: VPS, domain, bot name, backup schedule.
- Note: on 24 December the container ran locally with a throwaway database and passed the end-to-end check. The error about `__EFMigrationsHistory` in the log of the first start is normal. It has not run on a server behind a proxy.

### 13. Code

- C#: `Application`, `Infrastructure`, `Server`, `Server.Tests`; one public type per file; English XML comments and regions. Python tools: English docstrings and regions.
- Decide: project `CLAUDE.md` still says you merge pull requests and lists old design facts. Update it?
- Decide: the code style skill now asks for English comments (it asked for Russian before).
- Not done: the web client keeps its own folder layout and has several components per file, unlike the style skill.

### 14. Documents and video

- `docs/PRODUCT.md` is an old draft and was not updated.
- The README video: we record it together, you upload it to GitHub.

## Never verified

Real Telegram, a real phone, microphone recording, the camera, the bot with real messages, a deployment, load.
