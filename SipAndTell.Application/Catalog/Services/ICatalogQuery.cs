using SipAndTell.Application.Catalog.Models.Dto;

namespace SipAndTell.Application.Catalog.Services
{
    /// <summary>
    /// Reads the tea catalog
    /// </summary>
    public interface ICatalogQuery
    {
        /// <summary>
        /// Finds teas visible to the user: confirmed ones and their own pending ones
        /// </summary>
        /// <param name="userId">User identifier</param>
        /// <param name="text">Part of the name or null</param>
        /// <param name="limit">Maximum number of teas to return</param>
        /// <param name="offset">How many to skip, for the next page</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Teas for the catalog screen</returns>
        Task<IReadOnlyList<TeaDto>> SearchAsync(long userId, string? text, int limit, int offset = 0, CancellationToken cancellationToken = default);

        /// <summary>
        /// Teas waiting for a check, for administrators only
        /// </summary>
        /// <param name="limit">Maximum number of teas to return</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Pending teas</returns>
        Task<IReadOnlyList<TeaDto>> ListPendingAsync(int limit, CancellationToken cancellationToken = default);
    }
}
