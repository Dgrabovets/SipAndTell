using MediatR;
using SipAndTell.Application.Photos.Models.Enums;

namespace SipAndTell.Application.Photos.Commands
{
    /// <summary>
    /// Command that puts, replaces or removes a photo of the user's own tea session
    /// </summary>
    /// <param name="OwnerId">Who changes it (Telegram identifier)</param>
    /// <param name="EveningId">Tea session identifier</param>
    /// <param name="Kind">What the photo shows</param>
    /// <param name="Data">JPEG file, null to remove the photo</param>
    public record SetPhotoCommand(long OwnerId, Guid EveningId, PhotoKind Kind, byte[]? Data) : IRequest;
}
