using MediatR;

namespace SipAndTell.Application.Accounts.Commands
{
    /// <summary>
    /// Creates the user on the first visit or refreshes the name, and returns the invite code
    /// </summary>
    /// <param name="UserId">Telegram identifier</param>
    /// <param name="FirstName">First name</param>
    public record EnsureUserCommand(long UserId, string FirstName) : IRequest<string>;
}
