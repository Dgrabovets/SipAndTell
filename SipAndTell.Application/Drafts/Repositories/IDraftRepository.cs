using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Drafts.Models.Entities;

namespace SipAndTell.Application.Drafts.Repositories
{
    /// <summary>
    /// Draft repository. It never returns someone else's draft.
    /// </summary>
    public interface IDraftRepository : IRepository<Draft>
    {
        /// <summary>
        /// Adds a draft
        /// </summary>
        /// <param name="draft">Draft</param>
        void Add(Draft draft);

        /// <summary>
        /// Removes a draft
        /// </summary>
        /// <param name="draft">Draft</param>
        void Remove(Draft draft);

        /// <summary>
        /// Finds a draft when it belongs to the user
        /// </summary>
        /// <param name="id">Draft identifier</param>
        /// <param name="ownerId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The draft or null</returns>
        Task<Draft?> GetOwnedAsync(Guid id, long ownerId, CancellationToken cancellationToken = default);
    }
}
