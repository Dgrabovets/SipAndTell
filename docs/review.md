# Review list, 28 November 2026

**Check** means: open it and confirm it behaves as described. **Decide** means: your choice is needed.

## How to open it

Demo, no server: `npm --prefix web ci`, then `npm --prefix web run dev`, window about 375x812. With a local server: [api.md](api.md). In Telegram: [deploy.md](deploy.md).

## New in the third stage

- Check: add both photos to a session, see them in the details, remove one in an edit. On a phone: camera and gallery, an iPhone photo.
- Check: the bot keeps a sent photo, and it appears in the draft and then in the session.
- Check: a tea in the catalog shows its effect; the effect card in charts; the shared text.
- Check: Telegram's Back button with the delete question open closes only the question.
- Decide: photo layout (panel "Вид"). Recommendation: two side by side.
- Decide: progress variant (panel "Вид") and the level names. Recommendation: levels.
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

- Check: photo and video open the camera; voice records on a real phone (tap, talk, tap); fields marked "ИИ"; saving without a score; the tea cannot be changed while editing.
- Decide: the capture button layout (panel "Вид": three tiles, bottom dock, big microphone). Recommendation: bottom dock.
- Decide: a second tap on the chosen score clears it. Good enough, or a separate "no score" button?

### 4. Friends

- Check (new, server): the list, comparison bars, "remove" with a second tap, accepting an invite link.
- Decide: friends see your score and effects for a tea of the same name, never your review. Keep this rule?

### 5. Catalog and moderation

- Check: search and type filter; the tea sheet; "drink this tea".
- Decide (new element, never reviewed by you): the "to be checked" block with approve and reject, shown to administrators.
- Decide: approving a tea that already exists merges the two. A rejected tea stays visible to its author. Keep both?

### 6. Charts

- Check: two weeks by day, scores by type, mood map, time and place, you and friends.
- Decide: the tab name "Графики" and whether these five blocks are the right ones.

### 7. Bot drafts

- Decide (new element): dashed "drafts from the bot" cards on top of the diary.

### 8. Phone behaviour

- Check inside Telegram: haptics on save and delete, the Back button, safe areas, speed of the blur on your phone.

## Logic and everything else

### 9. Bot

- Check with a real bot: `/start` shows the button; a photo, voice or video gets an answer, the message is deleted, a draft appears.
- Decide: on failure the message stays in the chat. Bot texts are in `BotUpdateHandler.cs`.

### 10. Access and privacy

- Checked by tests: foreign sessions and drafts are never returned; ratings need friendship; moderation needs admin rights; launch data older than 24 hours is rejected.
- Decide: today anyone who finds the bot can use it, with no rate limit. Recommendation: an allow list or invite-only sign-up before the first friends, and rate limits before a real AI (it costs money).

### 11. AI

- Everything AI is simulated.
- Decide: the provider. Recommendation: Whisper for speech (you already use it in Steward.Reels) and one model with vision for the photo, the story split and the tea reference. Keys stay in the environment.
- Decide: take only the sound from video (now), or also a few frames for the package.

### 12. Data and hosting

- Check: `python tools/api_check.py` against your server.
- Decide: VPS, domain, bot name, backup schedule.
- Note: on 28 November the container ran locally with a throwaway database and passed the end-to-end check. The error about `__EFMigrationsHistory` in the log of the first start is normal. It has not run on a server behind a proxy.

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
