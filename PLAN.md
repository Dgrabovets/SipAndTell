# План: всё, что осталось до проверки владельцем

Владелец ушёл и сказал разрабатывать всё, что можно, а утром согласовать и проверить. Работа идёт по этому прямому указанию. Сервер живёт в ветке `feat/server` (pull request 2), клиент в `feat/web-client` (pull request 1). Все решения, которые принимает Claude без владельца, помечены «решил сам» и легко меняются.

## Цель

К утру у владельца работающее приложение на тестовых данных, которое можно открыть и проверять экран за экраном, и каркас сервера с тестами.

## Что делаем

- Клиент (`web/`, ветка `feat/web-client`): все экраны навигации, форма «Выпил» с сохранением, пустые и загрузочные состояния, вибрация и звук, настоящая запись голоса.
- Сервер (`SipAndTell.slnx`, ветка `feat/server`): каркас ASP.NET Core на .NET 10, API чашек, друзей, каталога и статистики, проверка данных Telegram, заготовка бота, имитация ИИ, тесты.
- README: демо-видео в конце.

## Что не делаем

- Настоящий ИИ (нужны ключи, их Claude не читает и не пишет в репозиторий). Вместо него интерфейс сервиса и имитация.
- Публичный запуск, развёртывание, реальный бот в Telegram (нужен токен).
- Проверку на реальном телефоне: это шаг владельца.

## Этапы

### 1. Клиент: данные
- [x] Хранилище чашек в клиенте: добавление, удаление, правка, «Выпить ещё раз», сохранение в браузере.
- [x] Форма «Выпил» сохраняет чашку, на главной она появляется (решил сам: кнопки съёмки «панель внизу», остальные варианты остаются в панели «Вид»).
- [x] Свайп-кнопки «Изменить» и «Удалить» работают.

### 2. Клиент: экраны навигации
- [x] «Друзья»: список друзей, ссылка-приглашение (копирование), сравнение оценок с каждым другом.
- [x] «Каталог»: поиск, фильтр по типу, карточка чая со справкой, метка «на проверке» у новых.
- [x] «Статистика»: чаепития по дням, средняя оценка по типам, средняя карта настроений, время суток и места, сравнение с друзьями (решил сам: четвёртая вкладка навигации).

### 3. Клиент: состояния и отклик
- [x] Пустое состояние дневника, каталога и друзей.
- [ ] Загрузка списка: скелет карточек появится вместе с сервером, пока данные приходят из браузера, ждать нечего. Загрузка ИИ (справка, разбор фото и голоса) уже есть.
- [x] Вибрация Telegram на успешное «Выпил» и на подтверждение удаления.
- [x] Звук сохранения (решил сам: короткий мягкий тон, с выключателем).
- [x] Кнопка «Назад» Telegram при открытой шторке.
- [x] Настоящая запись голоса (MediaRecorder), если недоступна, имитация.

### 3а. Правки по проверке
- [x] Выбор вариантов, которые остались в панели «Вид», делает владелец.

### 4. Сервер
- [x] Каркас решения: `SipAndTell.Server`, `SipAndTell.Server.Tests`, `SipAndTell.slnx`.
- [x] Модель данных (миграции PostgreSQL не сделаны), доступ к данным по правилам `safe-persistence`.
- [x] API: чашки и каталог, чужие строки не отдаются (друзья и статистика на сервере не сделаны).
- [x] Проверка `initData` Telegram.
- [x] Сервис ИИ: интерфейс и имитация; черновик чашки по фото и голосу.
- [x] Вебхук бота: приём фото и голосового, черновик, удаление присланного после обработки.
- [x] Тесты на логику и доступ к данным.

### 5. Документы и видео
- [x] `docs/ELEMENTS.md`, `docs/api.md`, README обновлены (`docs/PRODUCT.md` не трогал).
- [ ] Демо-видео в README: сделано только 7 скриншотов, видео нужно собирать с владельцем (вложение GitHub загружает он сам).
- [x] Список для утренней проверки (в последнем сообщении сессии).

## Варианты и открытые вопросы

- Вид кнопок съёмки формы «Выпил»: плитки, панель внизу, большой микрофон. Пока панель внизу.
- Какая модель смотрит фото и расшифровывает речь, где она живёт.
- Что брать из видео: звук и несколько кадров.
- Можно ли боту удалять присланное в личном чате (по документации Telegram можно, не проверено).
- Слить `feat/web-client` одним pull request или разделить на части.

## Stage 2 (28 November 2026): bring the project to completion

The owner asked to finish the project without them; Claude may open and merge pull requests.

- [x] Merge pull requests 1 and 2.
- [x] English comments and regions in C# and the web client, CI.
- [x] Server: friends and invites, editing, bot drafts, moderation, tea reference, `/start` button, input checks.
- [x] Server: migrations, checked end to end on a real PostgreSQL, Docker and compose, webhook tool.
- [x] Client: server mode with Telegram sign-in, loading and error states, drafts, moderation, optional score.
- [x] Client tests.
- [x] Docs: README, API, deployment guide.
- [ ] Owner: choose the capture button layout, the AI provider, hosting and the bot name.
- [ ] Owner: check on a real phone inside Telegram, record the README video.

Not in scope: public launch, a real AI model (needs keys and a choice), statistics on the server (the client computes them).

## Stage 3 (28 November 2026): review, audit, ideas

The owner asked to fix every review finding, run an audit and fix it, then apply the ideas, and to check it all afterwards.

- [x] Review of the server stage: 15 findings fixed (pull request 6).
- [x] Repository audit: 12 findings fixed (pull request 7).
- [x] Photos of the packaging and the surroundings, in the app and from the bot (pull request 8).
- [x] Tea effect in the catalog, charts and sharing; progress in two variants (pull request 9).
- [x] Owner: choose the new variants (photos, progress).
- [ ] Owner: answer the questions in `docs/review.md`.

Ideas left for the owner, each needs a decision or a key first:

- [ ] A real AI model: photo, speech, mood from text, the tea reference, the AI check before the administrator.
- [ ] Optional geolocation: what is stored and who sees it.
- [ ] Learning pages: what to teach.
- [ ] Search in outside tea databases: which ones.
- [ ] Own attributes per tea type: which attributes.
- [ ] Bot notifications: about what.
- [ ] README video, recorded together.

## Stage 4 (24 December 2026): ready for the first circle

The owner asked to bring the app to the point where only the design comparison and the release are left. Everything is local, in the branch `claude/first-circle-ready-a076c9`: no push, no pull request, no deployment.

- [x] All screens walked at 375x812 and 360 wide, in the demo and with a server; the errors found are fixed.
- [x] Loading, error, "no invite" and "outside Telegram" screens.
- [x] Issue 11: a period for the charts. Issue 12: comparing two teas in the catalog. Issue 13: nothing left without a real AI model and a phone.
- [x] Invite-only entry (решил сам: every member can invite) and limits (решил сам: 240 requests a minute, 30 files an hour per person).
- [x] The simulated AI is named as such in the app and in the bot.
- [x] The container is built and checked end to end with a throwaway database.
- [x] `docs/design-review.html`: nine open decisions, variants A, B, C.
- [x] Owner chose variant A in all nine questions (24 December 2026).
- [ ] Owner: hosting, domain, bot name, token, then a check on a real phone. The list is in `docs/deploy.md`.
- [x] The choice is applied, the losing variants and the panel "Вид" are removed.
- [ ] Push, pull request, release: on the owner's word.
