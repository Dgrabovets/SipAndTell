namespace SipAndTell.Application.Accounts.Models.Dto
{
    /// <summary>
    /// A friend for the friends screen
    /// </summary>
    /// <param name="Id">Telegram identifier</param>
    /// <param name="FirstName">First name</param>
    public record FriendDto(long Id, string FirstName);
}
