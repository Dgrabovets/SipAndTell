using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Drafts.Models.Entities;
using SipAndTell.Application.Drafts.Services;

namespace SipAndTell.Infrastructure.Drafts.Services
{
    /// <summary>
    /// Reads drafts: own ones only, newest first
    /// </summary>
    public class DraftQuery : IDraftQuery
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
        public DraftQuery(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<IReadOnlyList<Draft>> ListAsync(long ownerId, CancellationToken cancellationToken = default)
        {
            return await _context.Drafts.AsNoTracking()
                .Where(d => d.OwnerId == ownerId)
                .OrderByDescending(d => d.CreatedAt)
                .Take(50)
                .ToListAsync(cancellationToken);
        }

        #endregion Methods
    }
}
