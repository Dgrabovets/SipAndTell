using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Web;
using SipAndTell.Application.Auth.Models;

namespace SipAndTell.Application.Auth.Services
{
    /// <summary>
    /// Checks initData by the Telegram rules: an HMAC-SHA256 signature derived from the bot token, and the age
    /// </summary>
    public class TelegramInitDataValidator : ITelegramAuth
    {
        #region Fields

        /// <summary>
        /// Secret key derived from the bot token
        /// </summary>
        private readonly byte[] _secretKey;

        /// <summary>
        /// How long the data counts as fresh
        /// </summary>
        private readonly TimeSpan _maxAge;

        /// <summary>
        /// Time source
        /// </summary>
        private readonly TimeProvider _time;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the validator
        /// </summary>
        /// <param name="botToken">Bot token</param>
        /// <param name="maxAge">How long the data counts as fresh</param>
        /// <param name="time">Time source</param>
        public TelegramInitDataValidator(string botToken, TimeSpan maxAge, TimeProvider time)
        {
            ArgumentException.ThrowIfNullOrWhiteSpace(botToken);
            _secretKey = HMACSHA256.HashData(Encoding.UTF8.GetBytes("WebAppData"), Encoding.UTF8.GetBytes(botToken));
            _maxAge = maxAge;
            _time = time ?? throw new ArgumentNullException(nameof(time));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public TelegramUser? Validate(string initData)
        {
            if (string.IsNullOrWhiteSpace(initData))
            {
                return null;
            }

            var pairs = HttpUtility.ParseQueryString(initData);
            var hash = pairs["hash"];
            if (string.IsNullOrEmpty(hash))
            {
                return null;
            }

            var checkString = string.Join(
                "\n",
                pairs.AllKeys.Where(k => k is not null and not "hash").OrderBy(k => k, StringComparer.Ordinal).Select(k => $"{k}={pairs[k]}"));
            var expected = HMACSHA256.HashData(_secretKey, Encoding.UTF8.GetBytes(checkString));

            byte[] given;
            try
            {
                given = Convert.FromHexString(hash);
            }
            catch (FormatException)
            {
                return null;
            }

            if (!CryptographicOperations.FixedTimeEquals(expected, given))
            {
                return null;
            }

            if (!long.TryParse(pairs["auth_date"], out var seconds)
                || _time.GetUtcNow() - DateTimeOffset.FromUnixTimeSeconds(seconds) > _maxAge)
            {
                return null;
            }

            return ReadUser(pairs["user"]);
        }

        /// <summary>
        /// Reads the user from the user field
        /// </summary>
        private static TelegramUser? ReadUser(string? json)
        {
            if (string.IsNullOrEmpty(json))
            {
                return null;
            }

            try
            {
                using var document = JsonDocument.Parse(json);
                var root = document.RootElement;
                var firstName = root.TryGetProperty("first_name", out var name) ? name.GetString() ?? string.Empty : string.Empty;
                return new TelegramUser(root.GetProperty("id").GetInt64(), firstName);
            }
            catch (Exception ex) when (ex is JsonException or KeyNotFoundException or InvalidOperationException or FormatException)
            {
                return null;
            }
        }

        #endregion Methods
    }
}
