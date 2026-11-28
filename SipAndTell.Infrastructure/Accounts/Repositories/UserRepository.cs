using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Infrastructure.Accounts.Repositories
{
    /// <summary>
    /// User repository
    /// </summary>
    public class UserRepository : IUserRepository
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
        public UserRepository(SipAndTellContext context)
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
        public void Add(User user)
        {
            _context.Users.Add(user);
        }

        /// <inheritdoc />
        public Task<User?> GetAsync(long id, CancellationToken cancellationToken = default)
        {
            return _context.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        }

        /// <inheritdoc />
        public Task<User?> FindByInviteCodeAsync(string code, CancellationToken cancellationToken = default)
        {
            return _context.Users.FirstOrDefaultAsync(u => u.InviteCode == code, cancellationToken);
        }

        #endregion Methods
    }
}
