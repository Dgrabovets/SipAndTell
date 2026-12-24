using Microsoft.Extensions.Logging.Abstractions;
using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Bot.Services;
using SipAndTell.Infrastructure.Ai;
using SipAndTell.Infrastructure.Drafts.Repositories;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Bot
{
    /// <summary>
    /// Bot: sent files are analysed, the answer goes to the chat, the message is removed only after success
    /// </summary>
    public class BotUpdateHandlerTests
    {
        #region Methods

        private readonly SipAndTell.Infrastructure.SipAndTellContext _context = TestContext.Create();

        private BotUpdateHandler Handler(SipAndTell.Application.Ai.Services.IAiDraftService ai, FakeBot bot, FakeAccess? access = null) => new(ai, access ?? new FakeAccess(), access ?? new FakeAccess(), bot, new DraftRepository(_context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(_context), TimeProvider.System, NullLogger<BotUpdateHandler>.Instance);

        /// <summary>
        /// The draft is stored for the sender, and nothing is stored when analysis fails
        /// </summary>
        [Fact]
        public async Task Handle_StoresDraftForSenderOnlyOnSuccess()
        {
            await Handler(new BrokenAi(), new FakeBot()).HandleAsync(new BotUpdate(10, 5, 90, "photo-id", null, null));
            Assert.Empty(_context.Drafts);

            await Handler(new FakeAiDraftService(), new FakeBot()).HandleAsync(new BotUpdate(10, 5, 91, null, "voice-id", null));
            Assert.Equal(5, Assert.Single(_context.Drafts).OwnerId);
        }

        /// <summary>
        /// A photo is analysed: the answer is sent and the original message removed
        /// </summary>
        [Fact]
        public async Task Handle_Photo_RepliesAndDeletesOriginal()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 77, "photo-id", null, null));

            Assert.Single(bot.Sent);
            Assert.Contains("Да Хун Пао", bot.Sent[0]);
            Assert.Equal([77], bot.Deleted);
        }

        /// <summary>
        /// A voice message is analysed: the score is in the answer and the message removed
        /// </summary>
        [Fact]
        public async Task Handle_Voice_RepliesAndDeletesOriginal()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 78, null, "voice-id", null));

            Assert.Contains("9 из 10", bot.Sent[0]);
            Assert.Equal([78], bot.Deleted);
        }

        /// <summary>
        /// A video goes the same way as voice
        /// </summary>
        [Fact]
        public async Task Handle_Video_IsTreatedAsVoice()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 79, null, null, "video-id"));

            Assert.Equal([79], bot.Deleted);
        }

        /// <summary>
        /// When analysis fails the person is told, and the message stays in the chat to be sent again
        /// </summary>
        [Fact]
        public async Task Handle_AiFails_KeepsOriginalAndApologises()
        {
            var bot = new FakeBot();

            await Handler(new BrokenAi(), bot).HandleAsync(new BotUpdate(10, 5, 80, "photo-id", null, null));

            Assert.Empty(bot.Deleted);
            Assert.Contains("Не получилось", bot.Sent[0]);
        }

        /// <summary>
        /// The bot ignores a message without files
        /// </summary>
        [Fact]
        public async Task Handle_NoFiles_DoesNothing()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 81, null, null, null));

            Assert.Empty(bot.Sent);
            Assert.Empty(bot.Deleted);
        }

        /// <summary>
        /// /start gets the app button, any other text is ignored
        /// </summary>
        [Fact]
        public async Task Handle_Start_SendsAppButtonOnly()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 92, null, null, null, "/start abc"));
            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 93, null, null, null, "привет"));

            Assert.Equal([10L], bot.Buttons);
            Assert.Empty(bot.Deleted);
        }

        /// <summary>
        /// A stranger and a person over the quota get an explanation: nothing is stored, the message stays
        /// </summary>
        [Theory]
        [InlineData(false, true, "по приглашению")]
        [InlineData(true, false, "Слишком много")]
        public async Task Handle_NotAllowed_ExplainsAndStoresNothing(bool allowed, bool hasQuota, string expected)
        {
            var bot = new FakeBot();
            var access = new FakeAccess { Allowed = allowed, HasQuota = hasQuota };

            await Handler(new FakeAiDraftService(), bot, access).HandleAsync(new BotUpdate(10, 5, 94, "photo-id", null, null));

            Assert.Contains(expected, Assert.Single(bot.Sent));
            Assert.Empty(bot.Deleted);
            Assert.Empty(_context.Drafts);
        }

        /// <summary>
        /// While the AI is a sample the bot says so and does not claim it recognised the file
        /// </summary>
        [Fact]
        public async Task Handle_SimulatedAi_SaysTheDraftIsASample()
        {
            var bot = new FakeBot();

            await Handler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 5, 95, "photo-id", null, null));

            Assert.Contains("ИИ ещё не подключён", bot.Sent[0]);
            Assert.DoesNotContain("Распознал", bot.Sent[0]);
        }

        #endregion Methods
    }
}
