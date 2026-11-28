using MediatR;

namespace SipAndTell.Application.Drafts.Commands
{
    /// <summary>
    /// Removes the user's own draft, after saving it or when it is not needed
    /// </summary>
    /// <param name="OwnerId">Who removes</param>
    /// <param name="DraftId">Draft identifier</param>
    public record DeleteDraftCommand(long OwnerId, Guid DraftId) : IRequest;
}
