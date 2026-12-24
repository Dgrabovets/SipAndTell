namespace SipAndTell.Application.Ai.Services
{
    /// <summary>
    /// How many files one person may send for analysis: a real AI model costs money. The app and the bot share the quota.
    /// </summary>
    public interface IAiQuota
    {
        /// <summary>
        /// Takes one analysis from the person's quota
        /// </summary>
        /// <param name="userId">Telegram identifier</param>
        /// <returns>false when the quota is used up for now</returns>
        bool TryTake(long userId);
    }
}
