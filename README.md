# Sip & Tell

A tea diary for friends as a Telegram Mini App. You record a tea session (the tea, a score, your mood, the circumstances, how it felt, your own words), your friends see your ratings and you compare them with theirs. Nothing to install: the bot opens the app inside Telegram.

The interface is in Russian. The first round is for the author's friends only.

## What it does

- **Diary:** tea cards tinted by tea type, a weekly summary, a calendar, swipe to edit or delete.
- **Session details:** an animated mood radar, circumstances, review, friends' scores, an "Effect" tab (you and friends, or two teas side by side) and an "About the tea" tab.
- **"I drank" form:** a photo, a video or a voice story fill the fields; every field can be corrected by hand. Photos of the packaging and the surroundings stay with the session.
- **Friends** by invite link (the diary is invite-only), a **catalog** with moderation of new teas and the effect of each tea, **charts** with your progress.
- **Bot:** send a photo or a voice message, get a draft in the diary; the sent message is deleted after a successful analysis.

The AI analysis is simulated for now.

![Diary](docs/screenshots/01-diary.jpg)

| Details | Effect | Calendar |
|---|---|---|
| ![Details](docs/screenshots/02-details.jpg) | ![Effect](docs/screenshots/03-effect.jpg) | ![Calendar](docs/screenshots/04-calendar.jpg) |

| Friends | Charts | "I drank" form |
|---|---|---|
| ![Friends](docs/screenshots/05-friends.jpg) | ![Charts](docs/screenshots/06-charts.jpg) | ![Form](docs/screenshots/07-drink-form.jpg) |

## Run it

Demo without a server (data stays in the browser):

```bash
npm --prefix web ci
```

```bash
npm --prefix web run dev
```

Open the address in a window about 375x812. With a local server see [docs/api.md](docs/api.md); to put it into Telegram see [docs/deploy.md](docs/deploy.md).

## Check it

```bash
dotnet test SipAndTell.slnx
```

```bash
npm --prefix web test
```

## Stack

- Server: C#, ASP.NET Core on .NET 10, one process (client, API, bot webhook), PostgreSQL with EF Core.
- Client: React, TypeScript, Vite, Motion, `@twa-dev/sdk`.

Interface decisions are in [docs/ELEMENTS.md](docs/ELEMENTS.md), ideas for later in [docs/IDEAS.md](docs/IDEAS.md), the work plan in [PLAN.md](PLAN.md).

## The experiment

The owner decides how the app looks and works. Claude (Claude Code) writes all the code, tests and documentation. Each element was chosen by the owner from live variants. The goal is to find out whether a working product can go from an idea to friends without the owner writing code.

A video presentation will be added together with the owner.

## History

The ideas came from an archived project, Nightpour. The author stopped drinking, and the friends got into tea.
