using MediatR;

namespace SipAndTell.Application.Evenings.Commands
{
    /// <summary>
    /// Command that deletes the user's own tea session
    /// </summary>
    /// <param name="OwnerId">Who deletes (Telegram identifier)</param>
    /// <param name="EveningId">Tea session identifier</param>
    public record DeleteEveningCommand(long OwnerId, Guid EveningId) : IRequest;
}
