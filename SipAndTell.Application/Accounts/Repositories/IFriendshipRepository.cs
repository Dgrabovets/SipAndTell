using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Accounts.Repositories
{
    /// <summary>
    /// Friendship repository
    /// </summary>
    public interface IFriendshipRepository : IRepository<Friendship>
    {
        /// <summary>
        /// Adds a friendship
        /// </summary>
        /// <param name="friendship">Friendship</param>
        void Add(Friendship friendship);

        /// <summary>
        /// Removes a friendship
        /// </summary>
        /// <param name="friendship">Friendship</param>
        void Remove(Friendship friendship);

        /// <summary>
        /// Finds the friendship of two people
        /// </summary>
        /// <param name="one">One person</param>
        /// <param name="other">The other person</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The friendship or null</returns>
        Task<Friendship?> GetAsync(long one, long other, CancellationToken cancellationToken = default);
    }
}
