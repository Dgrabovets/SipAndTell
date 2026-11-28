using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Photos.Models.Entities;

namespace SipAndTell.Application.Photos.Repositories
{
    /// <summary>
    /// Photo repository. It never returns someone else's photo.
    /// </summary>
    public interface IPhotoRepository : IRepository<Photo>
    {
        /// <summary>
        /// Adds a photo
        /// </summary>
        /// <param name="photo">Photo</param>
        void Add(Photo photo);

        /// <summary>
        /// Removes a photo
        /// </summary>
        /// <param name="photo">Photo</param>
        void Remove(Photo photo);

        /// <summary>
        /// The user's photos of a tea session or a draft
        /// </summary>
        /// <param name="subjectId">Tea session or draft</param>
        /// <param name="ownerId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Photos, possibly none</returns>
        Task<List<Photo>> ListOwnedAsync(Guid subjectId, long ownerId, CancellationToken cancellationToken = default);
    }
}
