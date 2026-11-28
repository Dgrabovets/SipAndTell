namespace SipAndTell.Server.Models
{
    /// <summary>
    /// Request to accept an invite
    /// </summary>
    /// <param name="Code">Invite code</param>
    public record AcceptInviteRequest(string Code);
}
