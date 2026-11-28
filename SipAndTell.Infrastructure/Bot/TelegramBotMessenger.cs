using System.Net.Http.Json;
using System.Text.Json;
using SipAndTell.Application.Bot.Services;

namespace SipAndTell.Infrastructure.Bot
{
    /// <summary>
    /// Bot actions through the Telegram Bot API. The token comes from the environment and is never logged.
    /// </summary>
    public class TelegramBotMessenger : IBotMessenger
    {
        #region Fields

        /// <summary>
        /// HTTP client
        /// </summary>
        private readonly HttpClient _http;

        /// <summary>
        /// Bot token
        /// </summary>
        private readonly string _token;

        /// <summary>
        /// Address of the Mini App, empty while it is not deployed
        /// </summary>
        private readonly string? _appUrl;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the client
        /// </summary>
        /// <param name="http">HTTP client</param>
        /// <param name="token">Bot token</param>
        /// <param name="appUrl">HTTPS address of the Mini App, optional</param>
        public TelegramBotMessenger(HttpClient http, string token, string? appUrl = null)
        {
            _http = http ?? throw new ArgumentNullException(nameof(http));
            ArgumentException.ThrowIfNullOrWhiteSpace(token);
            _token = token;
            _appUrl = appUrl;
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<Stream> DownloadAsync(string fileId, CancellationToken cancellationToken = default)
        {
            using var response = await _http.PostAsJsonAsync($"https://api.telegram.org/bot{_token}/getFile", new { file_id = fileId }, cancellationToken);
            response.EnsureSuccessStatusCode();
            using var document = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            var path = document.RootElement.GetProperty("result").GetProperty("file_path").GetString();
            return await _http.GetStreamAsync($"https://api.telegram.org/file/bot{_token}/{path}", cancellationToken);
        }

        /// <inheritdoc />
        public async Task SendTextAsync(long chatId, string text, CancellationToken cancellationToken = default)
        {
            using var response = await _http.PostAsJsonAsync($"https://api.telegram.org/bot{_token}/sendMessage", new { chat_id = chatId, text }, cancellationToken);
            response.EnsureSuccessStatusCode();
        }

        /// <inheritdoc />
        public async Task SendAppButtonAsync(long chatId, string text, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(_appUrl))
            {
                await SendTextAsync(chatId, text, cancellationToken);
                return;
            }

            var markup = new { inline_keyboard = new[] { new[] { new { text = "Открыть дневник", web_app = new { url = _appUrl } } } } };
            using var response = await _http.PostAsJsonAsync($"https://api.telegram.org/bot{_token}/sendMessage", new { chat_id = chatId, text, reply_markup = markup }, cancellationToken);
            response.EnsureSuccessStatusCode();
        }

        /// <inheritdoc />
        public async Task DeleteMessageAsync(long chatId, int messageId, CancellationToken cancellationToken = default)
        {
            using var response = await _http.PostAsJsonAsync($"https://api.telegram.org/bot{_token}/deleteMessage", new { chat_id = chatId, message_id = messageId }, cancellationToken);
            response.EnsureSuccessStatusCode();
        }

        #endregion Methods
    }
}
