using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Evenings.Models.Entities;

namespace SipAndTell.Application.Evenings.Repositories
{
    /// <summary>
    /// Tea session repository
    /// </summary>
    public interface IEveningRepository : IRepository<Evening>
    {
        /// <summary>
        /// Adds a tea session
        /// </summary>
        /// <param name="evening">Tea session</param>
        void Add(Evening evening);

        /// <summary>
        /// Removes a tea session
        /// </summary>
        /// <param name="evening">Tea session</param>
        void Remove(Evening evening);

        /// <summary>
        /// Every session of one tea, of any owner. For merging teas.
        /// </summary>
        /// <param name="teaId">Tea identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Tea sessions</returns>
        Task<List<Evening>> ListByTeaAsync(Guid teaId, CancellationToken cancellationToken = default);

        /// <summary>
        /// Finds a tea session when it belongs to the user
        /// </summary>
        /// <param name="id">Tea session identifier</param>
        /// <param name="ownerId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The tea session, or null, including when it belongs to someone else</returns>
        Task<Evening?> GetOwnedAsync(Guid id, long ownerId, CancellationToken cancellationToken = default);
    }
}
