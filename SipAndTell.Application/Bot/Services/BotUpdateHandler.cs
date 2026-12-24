using Microsoft.Extensions.Logging;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Drafts.Models.Entities;
using SipAndTell.Application.Drafts.Repositories;
using SipAndTell.Application.Photos.Models.Entities;
using SipAndTell.Application.Photos.Models.Enums;
using SipAndTell.Application.Photos.Repositories;

namespace SipAndTell.Application.Bot.Services
{
    /// <summary>
    /// Handles photos, videos and voice messages sent to the bot: AI analysis, a reply in the chat, removal of the sent message.
    /// The message is removed from the chat only after a successful analysis, so it can be sent again after a failure.
    /// Failures are logged and not thrown: an error answer would make Telegram send the same update again.
    /// </summary>
    public class BotUpdateHandler
    {
        #region Constants

        /// <summary>
        /// Answer to the /start command
        /// </summary>
        private const string Welcome = "Это чайный дневник. Пришли сюда фото чая или расскажи о нём голосом, я соберу черновик.";

        /// <summary>
        /// Answer when no draft was made. Telegram does not let bots download files over 20 MB.
        /// </summary>
        private const string Failure = "Не получилось разобрать, попробуй отправить ещё раз. Файлы больше 20 МБ бот не принимает.";

        #endregion Constants

        #region Fields

        /// <summary>
        /// Photo and story analysis
        /// </summary>
        private readonly IAiDraftService _ai;

        /// <summary>
        /// Who is let in
        /// </summary>
        private readonly IAccessPolicy _access;

        /// <summary>
        /// How many files a person may send
        /// </summary>
        private readonly IAiQuota _quota;

        /// <summary>
        /// Bot actions in Telegram
        /// </summary>
        private readonly IBotMessenger _bot;

        /// <summary>
        /// Draft repository
        /// </summary>
        private readonly IDraftRepository _drafts;

        /// <summary>
        /// Photo repository
        /// </summary>
        private readonly IPhotoRepository _photos;

        /// <summary>
        /// Time source
        /// </summary>
        private readonly TimeProvider _time;

        /// <summary>
        /// Log of failures
        /// </summary>
        private readonly ILogger<BotUpdateHandler> _logger;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="ai">Photo and story analysis</param>
        /// <param name="access">Who is let in</param>
        /// <param name="quota">How many files a person may send</param>
        /// <param name="bot">Bot actions in Telegram</param>
        /// <param name="drafts">Draft repository</param>
        /// <param name="photos">Photo repository</param>
        /// <param name="time">Time source</param>
        /// <param name="logger">Log of failures</param>
        public BotUpdateHandler(IAiDraftService ai, IAccessPolicy access, IAiQuota quota, IBotMessenger bot, IDraftRepository drafts, IPhotoRepository photos, TimeProvider time, ILogger<BotUpdateHandler> logger)
        {
            _ai = ai ?? throw new ArgumentNullException(nameof(ai));
            _access = access ?? throw new ArgumentNullException(nameof(access));
            _quota = quota ?? throw new ArgumentNullException(nameof(quota));
            _bot = bot ?? throw new ArgumentNullException(nameof(bot));
            _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
            _photos = photos ?? throw new ArgumentNullException(nameof(photos));
            _time = time ?? throw new ArgumentNullException(nameof(time));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Handles an update
        /// </summary>
        /// <param name="update">The update</param>
        /// <param name="cancellationToken">Cancellation token</param>
        public async Task HandleAsync(BotUpdate update, CancellationToken cancellationToken = default)
        {
            var photo = update.PhotoFileId;
            var sound = update.VoiceFileId ?? update.VideoFileId;
            var start = update.Text?.StartsWith("/start", StringComparison.Ordinal) == true;
            if (photo is null && sound is null && !start)
            {
                return;
            }

            // Checked before anything is downloaded: a stranger costs neither traffic nor AI money.
            if (!await _access.IsAllowedAsync(update.UserId, cancellationToken))
            {
                await TryAsync(() => _bot.SendTextAsync(update.ChatId, "Это дневник для своих, вход по приглашению. Попроси у друга ссылку и открой дневник по ней.", cancellationToken), cancellationToken);
                return;
            }

            if (photo is null && sound is null)
            {
                await TryAsync(() => _bot.SendAppButtonAsync(update.ChatId, Welcome, cancellationToken), cancellationToken);
                return;
            }

            if (!_quota.TryTake(update.UserId))
            {
                await TryAsync(() => _bot.SendTextAsync(update.ChatId, "Слишком много файлов за час. Подожди немного и отправь ещё раз.", cancellationToken), cancellationToken);
                return;
            }

            // shortcut: the analysis runs inside the webhook request, move it to a queue that skips repeated updates when a real AI model is connected
            DraftResult draft;
            try
            {
                // The packaging photo is kept, sound and video are not stored anywhere.
                byte[]? picture = null;
                if (photo is not null)
                {
                    await using var stream = await _bot.DownloadAsync(photo, cancellationToken);
                    using var buffer = new MemoryStream();
                    await stream.CopyToAsync(buffer, cancellationToken);
                    picture = buffer.ToArray();
                    buffer.Position = 0;
                    draft = await _ai.FromPhotoAsync(buffer, cancellationToken);
                }
                else
                {
                    await using var stream = await _bot.DownloadAsync(sound!, cancellationToken);
                    draft = await _ai.FromVoiceAsync(stream, cancellationToken);
                }

                // The draft is saved before the original message is removed, so nothing is lost on a failure.
                var keep = Photo.IsAcceptable(picture);
                var saved = new Draft(update.UserId, draft, _time.GetUtcNow(), keep);
                _drafts.Add(saved);
                if (keep)
                {
                    _photos.Add(new Photo(saved.Id, update.UserId, PhotoKind.Package, picture!));
                }

                await _drafts.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            }
            catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogError(ex, "A file sent to the bot did not become a draft");
                await TryAsync(() => _bot.SendTextAsync(update.ChatId, Failure, cancellationToken), cancellationToken);
                return;
            }

            // The draft is already saved: a failed reply or removal must not ask the person to send the file again.
            await TryAsync(() => _bot.SendTextAsync(update.ChatId, Describe(draft, _ai.IsSimulated), cancellationToken), cancellationToken);
            await TryAsync(() => _bot.DeleteMessageAsync(update.ChatId, update.MessageId, cancellationToken), cancellationToken);
        }

        /// <summary>
        /// Runs a Telegram action and only logs its failure
        /// </summary>
        private async Task TryAsync(Func<Task> action, CancellationToken cancellationToken)
        {
            try
            {
                await action();
            }
            catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogWarning(ex, "A Telegram call failed");
            }
        }

        /// <summary>
        /// Describes briefly what was recognised
        /// </summary>
        private static string Describe(DraftResult draft, bool simulated)
        {
            var parts = new List<string>();
            if (draft.TeaName is not null)
            {
                parts.Add($"чай: {draft.TeaName}");
            }

            if (draft.Score is not null)
            {
                parts.Add($"оценка: {draft.Score} из 10");
            }

            if (draft.Review is not null)
            {
                parts.Add("отзыв записан");
            }

            if (simulated)
            {
                return "ИИ ещё не подключён, поэтому в черновике пример, а не разбор твоего файла: " + string.Join(", ", parts) + ". Открой приложение и впиши своё.";
            }

            return parts.Count == 0 ? "Ничего не распознал, открой приложение и заполни вручную." : "Распознал, " + string.Join(", ", parts) + ". Открой приложение, чтобы проверить и сохранить.";
        }

        #endregion Methods
    }
}
