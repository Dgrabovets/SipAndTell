using SipAndTell.Application.Drafts.Models.Entities;

namespace SipAndTell.Application.Drafts.Services
{
    /// <summary>
    /// Reads drafts
    /// </summary>
    public interface IDraftQuery
    {
        /// <summary>
        /// The user's own drafts, newest first
        /// </summary>
        /// <param name="ownerId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Drafts</returns>
        Task<IReadOnlyList<Draft>> ListAsync(long ownerId, CancellationToken cancellationToken = default);
    }
}
