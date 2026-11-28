namespace SipAndTell.Application.Auth.Models
{
    /// <summary>
    /// Telegram user whose launch data signature was verified
    /// </summary>
    /// <param name="Id">Telegram identifier</param>
    /// <param name="FirstName">First name</param>
    public record TelegramUser(long Id, string FirstName);
}
