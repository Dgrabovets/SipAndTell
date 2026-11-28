using SipAndTell.Application.Evenings.Models.Dto;

namespace SipAndTell.Application.Evenings.Services
{
    /// <summary>
    /// Reads tea sessions for the screens
    /// </summary>
    public interface IEveningQuery
    {
        /// <summary>
        /// The user's own tea sessions, newest first
        /// </summary>
        /// <param name="ownerId">User identifier</param>
        /// <param name="limit">Maximum number to return</param>
        /// <param name="offset">How many to skip, for the next page</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Tea sessions for the diary</returns>
        Task<IReadOnlyList<EveningDto>> ListAsync(long ownerId, int limit, int offset = 0, CancellationToken cancellationToken = default);
    }
}
