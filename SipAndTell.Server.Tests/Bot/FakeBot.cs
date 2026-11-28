using SipAndTell.Application.Bot.Services;

namespace SipAndTell.Server.Tests.Bot
{
    /// <summary>
    /// A bot that remembers what it was told to do
    /// </summary>
    internal sealed class FakeBot : IBotMessenger
    {
        #region Properties

        /// <summary>
        /// Makes every sent text fail, as when Telegram is unavailable
        /// </summary>
        public bool FailSend { get; init; }

        /// <summary>
        /// Sent texts
        /// </summary>
        public List<string> Sent { get; } = [];

        /// <summary>
        /// Deleted messages
        /// </summary>
        public List<int> Deleted { get; } = [];

        /// <summary>
        /// Chats that received the app button
        /// </summary>
        public List<long> Buttons { get; } = [];

        #endregion Properties

        #region Methods

        /// <inheritdoc />
        public Task<Stream> DownloadAsync(string fileId, CancellationToken cancellationToken = default) => Task.FromResult<Stream>(new MemoryStream([0xFF, 0xD8, 0xFF, 0xE0, 1]));

        /// <inheritdoc />
        public Task SendTextAsync(long chatId, string text, CancellationToken cancellationToken = default)
        {
            Sent.Add(text);
            return FailSend ? Task.FromException(new HttpRequestException("Telegram is unavailable")) : Task.CompletedTask;
        }

        /// <inheritdoc />
        public Task SendAppButtonAsync(long chatId, string text, CancellationToken cancellationToken = default)
        {
            Buttons.Add(chatId);
            return Task.CompletedTask;
        }

        /// <inheritdoc />
        public Task DeleteMessageAsync(long chatId, int messageId, CancellationToken cancellationToken = default)
        {
            Deleted.Add(messageId);
            return Task.CompletedTask;
        }

        #endregion Methods
    }
}
