using MediatR;
using SipAndTell.Application.Accounts.Models.Dto;

namespace SipAndTell.Application.Accounts.Commands
{
    /// <summary>
    /// Accepts someone's invite: both people become friends. Accepting twice changes nothing.
    /// </summary>
    /// <param name="UserId">Who accepts</param>
    /// <param name="FirstName">Name of who accepts</param>
    /// <param name="Code">Invite code of the person who invited</param>
    public record AcceptInviteCommand(long UserId, string FirstName, string Code) : IRequest<FriendDto>;
}
