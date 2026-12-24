namespace SipAndTell.Application.Accounts.Services
{
    /// <summary>
    /// Who is let into the app. The first round is for friends only.
    /// </summary>
    public interface IAccessPolicy
    {
        /// <summary>
        /// Whether the user may use the app and the bot
        /// </summary>
        /// <param name="userId">Telegram identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>true for members</returns>
        Task<bool> IsAllowedAsync(long userId, CancellationToken cancellationToken = default);
    }
}
