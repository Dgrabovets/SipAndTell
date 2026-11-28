using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Accounts.Repositories
{
    /// <summary>
    /// User repository
    /// </summary>
    public interface IUserRepository : IRepository<User>
    {
        /// <summary>
        /// Adds a user
        /// </summary>
        /// <param name="user">User</param>
        void Add(User user);

        /// <summary>
        /// Finds a user by identifier
        /// </summary>
        /// <param name="id">Telegram identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The user or null</returns>
        Task<User?> GetAsync(long id, CancellationToken cancellationToken = default);

        /// <summary>
        /// Finds the owner of an invite code
        /// </summary>
        /// <param name="code">Invite code</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The user or null</returns>
        Task<User?> FindByInviteCodeAsync(string code, CancellationToken cancellationToken = default);
    }
}
