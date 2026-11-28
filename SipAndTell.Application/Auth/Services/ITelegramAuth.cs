using SipAndTell.Application.Auth.Models;

namespace SipAndTell.Application.Auth.Services
{
    /// <summary>
    /// Verifies the data Telegram passes to the Mini App
    /// </summary>
    public interface ITelegramAuth
    {
        /// <summary>
        /// Checks the signature and the age of the launch data
        /// </summary>
        /// <param name="initData">The initData string from the Mini App</param>
        /// <returns>The user, or null when the data is forged, expired or broken</returns>
        TelegramUser? Validate(string initData);
    }
}
