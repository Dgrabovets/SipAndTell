using SipAndTell.Application.Accounts.Models.Dto;

namespace SipAndTell.Application.Accounts.Services
{
    /// <summary>
    /// Reads the friend list
    /// </summary>
    public interface IFriendQuery
    {
        /// <summary>
        /// Friends of a user, by name
        /// </summary>
        /// <param name="userId">User identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Friends</returns>
        Task<IReadOnlyList<FriendDto>> ListAsync(long userId, CancellationToken cancellationToken = default);
    }
}
