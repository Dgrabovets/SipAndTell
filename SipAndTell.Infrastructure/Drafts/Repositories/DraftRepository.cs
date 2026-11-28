using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Drafts.Models.Entities;
using SipAndTell.Application.Drafts.Repositories;

namespace SipAndTell.Infrastructure.Drafts.Repositories
{
    /// <summary>
    /// Draft repository. It never returns someone else's draft.
    /// </summary>
    public class DraftRepository : IDraftRepository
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
        public DraftRepository(SipAndTellContext context)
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
        public void Add(Draft draft)
        {
            _context.Drafts.Add(draft);
        }

        /// <inheritdoc />
        public void Remove(Draft draft)
        {
            _context.Drafts.Remove(draft);
        }

        /// <inheritdoc />
        public Task<Draft?> GetOwnedAsync(Guid id, long ownerId, CancellationToken cancellationToken = default)
        {
            return _context.Drafts.FirstOrDefaultAsync(d => d.Id == id && d.OwnerId == ownerId, cancellationToken);
        }

        #endregion Methods
    }
}
