using SipAndTell.Application.Auth.Models;

namespace SipAndTell.Server.Auth
{
    /// <summary>
    /// The Telegram user in the request context
    /// </summary>
    public static class HttpContextExtensions
    {
        #region Constants

        /// <summary>
        /// Key of the user in the request context
        /// </summary>
        private const string UserKey = "telegram-user";

        #endregion Constants

        #region Methods

        /// <summary>
        /// Remembers the verified user
        /// </summary>
        /// <param name="context">Request context</param>
        /// <param name="user">User</param>
        public static void SetTelegramUser(this HttpContext context, TelegramUser user)
        {
            context.Items[UserKey] = user;
        }

        /// <summary>
        /// Gets the verified user
        /// </summary>
        /// <param name="context">Request context</param>
        /// <returns>The user</returns>
        public static TelegramUser GetTelegramUser(this HttpContext context)
        {
            return context.Items[UserKey] as TelegramUser ?? throw new InvalidOperationException("The request did not pass the Telegram check");
        }

        #endregion Methods
    }
}
