using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Accounts.Services;

namespace SipAndTell.Infrastructure.Accounts.Services
{
    /// <summary>
    /// Lets in administrators and everyone who already has an account. An account of an ordinary person is created only by an accepted invite.
    /// </summary>
    public class InviteAccessPolicy : IAccessPolicy
    {
        #region Fields

        /// <summary>
        /// Administrators come in without an invite, so the first one can invite the others
        /// </summary>
        private readonly IAdminPolicy _admins;

        /// <summary>
        /// Database context
        /// </summary>
        private readonly SipAndTellContext _context;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the policy
        /// </summary>
        /// <param name="admins">Who is an administrator</param>
        /// <param name="context">Database context</param>
        public InviteAccessPolicy(IAdminPolicy admins, SipAndTellContext context)
        {
            _admins = admins ?? throw new ArgumentNullException(nameof(admins));
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<bool> IsAllowedAsync(long userId, CancellationToken cancellationToken = default)
        {
            return _admins.IsAdmin(userId) || await _context.Users.AnyAsync(u => u.Id == userId, cancellationToken);
        }

        #endregion Methods
    }
}
