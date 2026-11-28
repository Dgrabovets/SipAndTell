using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Bot.Services;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Bot webhook. Telegram sends the secret in the X-Telegram-Bot-Api-Secret-Token header, without it the answer is 404.
    /// </summary>
    [ApiController]
    [Route("bot")]
    public class BotController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Handles files sent to the bot
        /// </summary>
        private readonly BotUpdateHandler _handler;

        /// <summary>
        /// Webhook secret from the settings
        /// </summary>
        private readonly string? _secret;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="handler">Handles files sent to the bot</param>
        /// <param name="configuration">Settings: Telegram:WebhookSecret</param>
        public BotController(BotUpdateHandler handler, IConfiguration configuration)
        {
            _handler = handler ?? throw new ArgumentNullException(nameof(handler));
            _secret = configuration["Telegram:WebhookSecret"];
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Accepts an update from Telegram
        /// </summary>
        /// <param name="update">Update body</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("update")]
        public async Task<IActionResult> Update([FromBody] JsonElement update, CancellationToken cancellationToken = default)
        {
            var given = Request.Headers["X-Telegram-Bot-Api-Secret-Token"].ToString();
            if (string.IsNullOrEmpty(_secret) || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(given), Encoding.UTF8.GetBytes(_secret)))
            {
                return NotFound();
            }

            BotUpdate? parsed;
            try
            {
                parsed = Parse(update);
            }
            catch (Exception ex) when (ex is KeyNotFoundException or InvalidOperationException or FormatException)
            {
                // An update of an unexpected shape is accepted and ignored, otherwise Telegram would keep sending it.
                return Ok();
            }

            if (parsed is not null)
            {
                await _handler.HandleAsync(parsed, cancellationToken);
            }

            return Ok();
        }

        /// <summary>
        /// Reads the chat, the message and the files from an update
        /// </summary>
        private static BotUpdate? Parse(JsonElement update)
        {
            if (!update.TryGetProperty("message", out var message))
            {
                return null;
            }

            var chat = message.GetProperty("chat");
            // The bot deletes what it has processed, so it works only in private chats.
            if (chat.GetProperty("type").GetString() != "private")
            {
                return null;
            }

            var chatId = chat.GetProperty("id").GetInt64();
            var messageId = message.GetProperty("message_id").GetInt32();
            if (!message.TryGetProperty("from", out var from))
            {
                return null;
            }

            var userId = from.GetProperty("id").GetInt64();
            string? photo = null;
            if (message.TryGetProperty("photo", out var sizes) && sizes.GetArrayLength() > 0)
            {
                photo = sizes[sizes.GetArrayLength() - 1].GetProperty("file_id").GetString();
            }

            return new BotUpdate(chatId, userId, messageId, photo, FileId(message, "voice"), FileId(message, "video") ?? FileId(message, "video_note"),
                message.TryGetProperty("text", out var text) ? text.GetString() : null);
        }

        /// <summary>
        /// File identifier from a message field or null
        /// </summary>
        private static string? FileId(JsonElement message, string field)
        {
            return message.TryGetProperty(field, out var value) ? value.GetProperty("file_id").GetString() : null;
        }

        #endregion Methods
    }
}
