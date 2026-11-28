using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Catalog.Repositories;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Infrastructure.Catalog.Repositories
{
    /// <summary>
    /// Tea repository. It never returns other people's pending teas.
    /// </summary>
    public class TeaRepository : ITeaRepository
    {
        #region Fields

        /// <summary>
        /// Database context
        /// </summary>
        private readonly SipAndTellContext _context;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the repository
        /// </summary>
        /// <param name="context">Database context</param>
        public TeaRepository(SipAndTellContext context)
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
        public void Add(Tea tea)
        {
            _context.Teas.Add(tea);
        }

        /// <inheritdoc />
        public void Remove(Tea tea)
        {
            _context.Teas.Remove(tea);
        }

        /// <inheritdoc />
        public Task<Tea?> FindConfirmedByNameAsync(string normalizedName, CancellationToken cancellationToken = default)
        {
            return _context.Teas.FirstOrDefaultAsync(t => t.NormalizedName == normalizedName && t.Status == CatalogStatus.Confirmed, cancellationToken);
        }

        /// <inheritdoc />
        public Task<Tea?> GetAnyAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return _context.Teas.FirstOrDefaultAsync(t => t.Id == id, cancellationToken);
        }

        /// <inheritdoc />
        public Task<Tea?> GetVisibleAsync(Guid id, long userId, CancellationToken cancellationToken = default)
        {
            return _context.Teas.FirstOrDefaultAsync(t => t.Id == id && (t.Status == CatalogStatus.Confirmed || t.OwnerId == userId), cancellationToken);
        }

        /// <inheritdoc />
        public Task<Tea?> FindVisibleByNameAsync(string name, long userId, CancellationToken cancellationToken = default)
        {
            var normalized = Tea.Normalize(name);
            return _context.Teas
                .Where(t => t.NormalizedName == normalized && (t.Status == CatalogStatus.Confirmed || t.OwnerId == userId))
                .OrderByDescending(t => t.Status == CatalogStatus.Confirmed)
                .FirstOrDefaultAsync(cancellationToken);
        }

        #endregion Methods
    }
}
