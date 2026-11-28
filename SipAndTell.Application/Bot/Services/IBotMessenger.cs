namespace SipAndTell.Application.Bot.Services
{
    /// <summary>
    /// Bot actions in Telegram
    /// </summary>
    public interface IBotMessenger
    {
        /// <summary>
        /// Downloads a sent file
        /// </summary>
        /// <param name="fileId">Telegram file identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>File content</returns>
        Task<Stream> DownloadAsync(string fileId, CancellationToken cancellationToken = default);

        /// <summary>
        /// Sends a text to the chat
        /// </summary>
        /// <param name="chatId">Chat identifier</param>
        /// <param name="text">Text</param>
        /// <param name="cancellationToken">Cancellation token</param>
        Task SendTextAsync(long chatId, string text, CancellationToken cancellationToken = default);

        /// <summary>
        /// Sends a text with a button that opens the Mini App
        /// </summary>
        /// <param name="chatId">Chat identifier</param>
        /// <param name="text">Text</param>
        /// <param name="cancellationToken">Cancellation token</param>
        Task SendAppButtonAsync(long chatId, string text, CancellationToken cancellationToken = default);

        /// <summary>
        /// Deletes a message from the chat
        /// </summary>
        /// <param name="chatId">Chat identifier</param>
        /// <param name="messageId">Message identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        Task DeleteMessageAsync(long chatId, int messageId, CancellationToken cancellationToken = default);
    }
}
