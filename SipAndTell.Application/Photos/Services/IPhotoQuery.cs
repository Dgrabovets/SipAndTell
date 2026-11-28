using SipAndTell.Application.Photos.Models.Enums;

namespace SipAndTell.Application.Photos.Services
{
    /// <summary>
    /// Photo reading
    /// </summary>
    public interface IPhotoQuery
    {
        /// <summary>
        /// The file of the user's own photo
        /// </summary>
        /// <param name="subjectId">Tea session or draft</param>
        /// <param name="ownerId">User identifier</param>
        /// <param name="kind">What the photo shows</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>JPEG file or null</returns>
        Task<byte[]?> GetAsync(Guid subjectId, long ownerId, PhotoKind kind, CancellationToken cancellationToken = default);
    }
}
