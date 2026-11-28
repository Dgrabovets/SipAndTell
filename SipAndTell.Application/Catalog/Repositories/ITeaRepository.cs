using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Catalog.Repositories
{
    /// <summary>
    /// Tea repository
    /// </summary>
    public interface ITeaRepository : IRepository<Tea>
    {
        /// <summary>
        /// Adds a tea
        /// </summary>
        /// <param name="tea">Tea</param>
        void Add(Tea tea);

        /// <summary>
        /// Removes a tea that no session points to any more
        /// </summary>
        /// <param name="tea">Tea</param>
        void Remove(Tea tea);

        /// <summary>
        /// Finds a confirmed tea by name
        /// </summary>
        /// <param name="normalizedName">Name prepared for search</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The tea or null</returns>
        Task<Tea?> FindConfirmedByNameAsync(string normalizedName, CancellationToken cancellationToken = default);

        /// <summary>
        /// Finds any tea by identifier. For administrators only.
        /// </summary>
        /// <param name="id">Tea identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The tea or null</returns>
        Task<Tea?> GetAnyAsync(Guid id, CancellationToken cancellationToken = default);

        /// <summary>
        /// Finds a tea by identifier among those visible to the user: confirmed ones and their own
        /// </summary>
        /// <param name="id">Tea identifier</param>
        /// <param name="userId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The tea or null</returns>
        Task<Tea?> GetVisibleAsync(Guid id, long userId, CancellationToken cancellationToken = default);

        /// <summary>
        /// Finds a tea by name among those visible to the user: confirmed ones and their own
        /// </summary>
        /// <param name="name">Name</param>
        /// <param name="userId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The tea or null</returns>
        Task<Tea?> FindVisibleByNameAsync(string name, long userId, CancellationToken cancellationToken = default);
    }
}
