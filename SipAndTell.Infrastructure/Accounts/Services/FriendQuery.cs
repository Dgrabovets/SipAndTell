using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Accounts.Models.Dto;
using SipAndTell.Application.Accounts.Services;

namespace SipAndTell.Infrastructure.Accounts.Services
{
    /// <summary>
    /// Reads the friend list
    /// </summary>
    public class FriendQuery : IFriendQuery
    {
        #region Fields

        /// <summary>
        /// Database context
        /// </summary>
        private readonly SipAndTellContext _context;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the instance
        /// </summary>
        /// <param name="context">Database context</param>
        public FriendQuery(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<IReadOnlyList<FriendDto>> ListAsync(long userId, CancellationToken cancellationToken = default)
        {
            var ids = _context.Friendships.Where(f => f.UserId == userId || f.FriendId == userId).Select(f => f.UserId == userId ? f.FriendId : f.UserId);
            return await _context.Users.AsNoTracking()
                .Where(u => ids.Contains(u.Id))
                .OrderBy(u => u.FirstName)
                .Select(u => new FriendDto(u.Id, u.FirstName))
                .ToListAsync(cancellationToken);
        }

        #endregion Methods
    }
}
