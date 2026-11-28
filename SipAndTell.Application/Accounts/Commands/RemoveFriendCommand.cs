using MediatR;

namespace SipAndTell.Application.Accounts.Commands
{
    /// <summary>
    /// Ends a friendship from either side
    /// </summary>
    /// <param name="UserId">Who removes</param>
    /// <param name="FriendId">The friend to remove</param>
    public record RemoveFriendCommand(long UserId, long FriendId) : IRequest;
}
