namespace SipAndTell.Application.Accounts.Models.Dto
{
    /// <summary>
    /// The current user's profile
    /// </summary>
    /// <param name="Id">Telegram identifier</param>
    /// <param name="FirstName">First name</param>
    /// <param name="InviteCode">Code of the personal invite link</param>
    /// <param name="IsAdmin">Whether the user may check new teas</param>
    /// <param name="AiSimulated">Whether AI answers are samples because no real model is connected</param>
    public record ProfileDto(long Id, string FirstName, string InviteCode, bool IsAdmin, bool AiSimulated);
}
