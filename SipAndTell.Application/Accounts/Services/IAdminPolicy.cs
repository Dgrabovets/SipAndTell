namespace SipAndTell.Application.Accounts.Services
{
    /// <summary>
    /// Who may check new teas
    /// </summary>
    public interface IAdminPolicy
    {
        /// <summary>
        /// Whether the user is an administrator
        /// </summary>
        /// <param name="userId">Telegram identifier</param>
        /// <returns>true for administrators</returns>
        bool IsAdmin(long userId);
    }
}
