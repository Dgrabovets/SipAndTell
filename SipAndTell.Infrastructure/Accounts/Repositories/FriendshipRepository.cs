using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Infrastructure.Accounts.Repositories
{
    /// <summary>
    /// Friendship repository
    /// </summary>
    public class FriendshipRepository : IFriendshipRepository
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
        public FriendshipRepository(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Properties

        /// <inheritdoc />
        public IUnitOfWork UnitOfWork => _context;

        #endregion Properties

        #region Methods

        /// <inheritdoc />
        public void Add(Friendship friendship)
        {
            _context.Friendships.Add(friendship);
        }

        /// <inheritdoc />
        public void Remove(Friendship friendship)
        {
            _context.Friendships.Remove(friendship);
        }

        /// <inheritdoc />
        public Task<Friendship?> GetAsync(long one, long other, CancellationToken cancellationToken = default)
        {
            var smaller = Math.Min(one, other);
            var bigger = Math.Max(one, other);
            return _context.Friendships.FirstOrDefaultAsync(f => f.UserId == smaller && f.FriendId == bigger, cancellationToken);
        }

        #endregion Methods
    }
}
