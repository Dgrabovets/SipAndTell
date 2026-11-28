using System.Security.Cryptography;
using System.Text;
using SipAndTell.Application.Auth.Services;

namespace SipAndTell.Server.Tests.Auth
{
    /// <summary>
    /// Checks the signature of the Mini App launch data
    /// </summary>
    public class TelegramInitDataValidatorTests
    {
        #region Fields

        private const string Token = "123456:test-token";
        private static readonly DateTimeOffset Now = new(2026, 11, 20, 12, 0, 0, TimeSpan.Zero);

        #endregion Fields

        #region Methods

        /// <summary>
        /// Signs data the way Telegram does
        /// </summary>
        private static string Sign(string token, Dictionary<string, string> fields)
        {
            var check = string.Join("\n", fields.OrderBy(f => f.Key, StringComparer.Ordinal).Select(f => $"{f.Key}={f.Value}"));
            var secret = HMACSHA256.HashData(Encoding.UTF8.GetBytes("WebAppData"), Encoding.UTF8.GetBytes(token));
            var hash = Convert.ToHexStringLower(HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes(check)));
            return string.Join("&", fields.Select(f => $"{f.Key}={Uri.EscapeDataString(f.Value)}")) + "&hash=" + hash;
        }

        private static Dictionary<string, string> Fields(DateTimeOffset authDate)
        {
            return new Dictionary<string, string>
            {
                ["auth_date"] = authDate.ToUnixTimeSeconds().ToString(),
                ["query_id"] = "AAH",
                ["user"] = "{\"id\":42,\"first_name\":\"Аня\"}",
            };
        }

        private static TelegramInitDataValidator Validator() => new(Token, TimeSpan.FromHours(24), new FixedTime(Now));

        /// <summary>
        /// A valid signature yields the user
        /// </summary>
        [Fact]
        public void Validate_ValidData_ReturnsUser()
        {
            var user = Validator().Validate(Sign(Token, Fields(Now.AddMinutes(-5))));

            Assert.NotNull(user);
            Assert.Equal(42, user.Id);
            Assert.Equal("Аня", user.FirstName);
        }

        /// <summary>
        /// A signature made with another token is rejected
        /// </summary>
        [Fact]
        public void Validate_WrongToken_ReturnsNull()
        {
            Assert.Null(Validator().Validate(Sign("999:other", Fields(Now))));
        }

        /// <summary>
        /// Changing a field breaks the signature
        /// </summary>
        [Fact]
        public void Validate_TamperedField_ReturnsNull()
        {
            var signed = Sign(Token, Fields(Now)).Replace("42", "43");

            Assert.Null(Validator().Validate(signed));
        }

        /// <summary>
        /// Old data is rejected
        /// </summary>
        [Fact]
        public void Validate_Expired_ReturnsNull()
        {
            Assert.Null(Validator().Validate(Sign(Token, Fields(Now.AddDays(-2)))));
        }

        /// <summary>
        /// An empty string, a string without a signature and garbage are rejected
        /// </summary>
        [Theory]
        [InlineData("")]
        [InlineData("auth_date=1&user=%7B%7D")]
        [InlineData("hash=zzzz&auth_date=1")]
        [InlineData("совсем не данные")]
        public void Validate_Garbage_ReturnsNull(string initData)
        {
            Assert.Null(Validator().Validate(initData));
        }

        #endregion Methods
    }
}
