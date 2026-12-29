# Sip & Tell

A tea diary for friends as a Telegram Mini App. You record a tea session (the tea, a score, your mood, the circumstances, how it felt, your own words), your friends see your ratings and you compare them with theirs. Nothing to install: the bot opens the app inside Telegram.

The interface is in Russian. The first round is for the author's friends only.

## What it does

- **Diary:** sessions by day, the week on top unfolds into a month, swipe to edit or delete. Every session is a cup seen from above: the colour is the tea, the level is the score.
- **Recording a tea:** a recent tea and a score are enough: four taps with opening and saving. Words, mood, effect, place and photos are optional and folded.
- **Teas:** is this one worth buying? Your score and the friends' scores, your history, how it works on you, a reference text.
- **Friends** by invite link (the diary is invite-only): who scores higher and which teas you argue about.
- **Summary:** every cup of the period on a tray, the best teas, what to drink to wake up or to calm down.
- **Bot:** send a photo or a voice message, get a draft in the diary; the sent message is deleted after a successful analysis.

The AI analysis is simulated for now.

| Diary | Recording a tea | One session |
|---|---|---|
| ![Diary](docs/screenshots/01-diary.jpg) | ![Recording a tea](docs/screenshots/02-record.jpg) | ![One session](docs/screenshots/03-session.jpg) |

| Teas | A friend | Summary |
|---|---|---|
| ![Teas](docs/screenshots/04-teas.jpg) | ![A friend](docs/screenshots/05-friend.jpg) | ![Summary](docs/screenshots/06-summary.jpg) |

The light and the dark theme follow Telegram: [the dark one](docs/screenshots/07-dark.jpg).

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
- Client: React, TypeScript, Vite, Motion, `@twa-dev/sdk`. Font Commissioner (OFL), icons by [PixilUI](https://icons.pixilui.com) (MIT).

Interface decisions are in [docs/ELEMENTS.md](docs/ELEMENTS.md), ideas for later in [docs/IDEAS.md](docs/IDEAS.md), the work plan in [PLAN.md](PLAN.md).

## The experiment

The owner decides how the app looks and works. Claude (Claude Code) writes all the code, tests and documentation. The first interface was chosen by the owner element by element; the second one Claude designed alone in one night, at the owner's request. The goal is to find out whether a working product can go from an idea to friends without the owner writing code.

A video presentation will be added together with the owner.

## History

The ideas came from an archived project, Nightpour. The author stopped drinking, and the friends got into tea.
