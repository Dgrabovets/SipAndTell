using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Drafts.Models.Entities;
using SipAndTell.Application.Drafts.Repositories;

namespace SipAndTell.Application.Bot.Services
{
    /// <summary>
    /// Handles photos, videos and voice messages sent to the bot: AI analysis, a reply in the chat, removal of the sent message.
    /// The message is removed from the chat only after a successful analysis, so it can be sent again after a failure.
    /// </summary>
    public class BotUpdateHandler
    {
        #region Constants

        /// <summary>
        /// Answer to the /start command
        /// </summary>
        private const string Welcome = "Это чайный дневник. Пришли сюда фото чая или расскажи о нём голосом, я соберу черновик.";

        #endregion Constants

        #region Fields

        /// <summary>
        /// Photo and story analysis
        /// </summary>
        private readonly IAiDraftService _ai;

        /// <summary>
        /// Bot actions in Telegram
        /// </summary>
        private readonly IBotMessenger _bot;

        /// <summary>
        /// Draft repository
        /// </summary>
        private readonly IDraftRepository _drafts;

        /// <summary>
        /// Time source
        /// </summary>
        private readonly TimeProvider _time;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="ai">Photo and story analysis</param>
        /// <param name="bot">Bot actions in Telegram</param>
        /// <param name="drafts">Draft repository</param>
        /// <param name="time">Time source</param>
        public BotUpdateHandler(IAiDraftService ai, IBotMessenger bot, IDraftRepository drafts, TimeProvider time)
        {
            _ai = ai ?? throw new ArgumentNullException(nameof(ai));
            _bot = bot ?? throw new ArgumentNullException(nameof(bot));
            _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
            _time = time ?? throw new ArgumentNullException(nameof(time));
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
            if (photo is null && sound is null)
            {
                if (update.Text?.StartsWith("/start", StringComparison.Ordinal) == true)
                {
                    await _bot.SendAppButtonAsync(update.ChatId, Welcome, cancellationToken);
                }

                return;
            }

            try
            {
                DraftResult draft;
                if (photo is not null)
                {
                    await using var stream = await _bot.DownloadAsync(photo, cancellationToken);
                    draft = await _ai.FromPhotoAsync(stream, cancellationToken);
                }
                else
                {
                    await using var stream = await _bot.DownloadAsync(sound!, cancellationToken);
                    draft = await _ai.FromVoiceAsync(stream, cancellationToken);
                }

                // The draft is saved before the original message is removed, so nothing is lost on a failure.
                _drafts.Add(new Draft(update.UserId, draft, _time.GetUtcNow()));
                await _drafts.UnitOfWork.SaveEntitiesAsync(cancellationToken);
                await _bot.SendTextAsync(update.ChatId, Describe(draft), cancellationToken);
                await _bot.DeleteMessageAsync(update.ChatId, update.MessageId, cancellationToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                await _bot.SendTextAsync(update.ChatId, "Не получилось разобрать, попробуй отправить ещё раз.", cancellationToken);
            }
        }

        /// <summary>
        /// Describes briefly what was recognised
        /// </summary>
        private static string Describe(DraftResult draft)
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

            return parts.Count == 0 ? "Ничего не распознал, открой приложение и заполни вручную." : "Распознал, " + string.Join(", ", parts) + ". Открой приложение, чтобы проверить и сохранить.";
        }

        #endregion Methods
    }
}
