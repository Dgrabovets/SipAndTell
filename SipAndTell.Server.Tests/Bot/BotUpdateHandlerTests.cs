using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Bot.Services;
using SipAndTell.Infrastructure.Ai;

namespace SipAndTell.Server.Tests.Bot
{
    /// <summary>
    /// Bot: sent files are analysed, the answer goes to the chat, the message is removed only after success
    /// </summary>
    public class BotUpdateHandlerTests
    {
        #region Methods

        /// <summary>
        /// A photo is analysed: the answer is sent and the original message removed
        /// </summary>
        [Fact]
        public async Task Handle_Photo_RepliesAndDeletesOriginal()
        {
            var bot = new FakeBot();

            await new BotUpdateHandler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 77, "photo-id", null, null));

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

            await new BotUpdateHandler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 78, null, "voice-id", null));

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

            await new BotUpdateHandler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 79, null, null, "video-id"));

            Assert.Equal([79], bot.Deleted);
        }

        /// <summary>
        /// When analysis fails the person is told, and the message stays in the chat to be sent again
        /// </summary>
        [Fact]
        public async Task Handle_AiFails_KeepsOriginalAndApologises()
        {
            var bot = new FakeBot();

            await new BotUpdateHandler(new BrokenAi(), bot).HandleAsync(new BotUpdate(10, 80, "photo-id", null, null));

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

            await new BotUpdateHandler(new FakeAiDraftService(), bot).HandleAsync(new BotUpdate(10, 81, null, null, null));

            Assert.Empty(bot.Sent);
            Assert.Empty(bot.Deleted);
        }

        #endregion Methods
    }
}
