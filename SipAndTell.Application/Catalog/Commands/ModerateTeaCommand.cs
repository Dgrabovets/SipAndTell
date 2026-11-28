using MediatR;

namespace SipAndTell.Application.Catalog.Commands
{
    /// <summary>
    /// An administrator approves or rejects a new tea
    /// </summary>
    /// <param name="UserId">Who decides</param>
    /// <param name="TeaId">Which tea</param>
    /// <param name="Approve">true to show it to everyone, false to leave it to the author</param>
    public record ModerateTeaCommand(long UserId, Guid TeaId, bool Approve) : IRequest;
}
