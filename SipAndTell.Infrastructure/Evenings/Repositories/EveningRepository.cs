using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Evenings.Models.Entities;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Evenings.Repositories
{
    /// <summary>
    /// Tea session repository. It never returns someone else's session.
    /// </summary>
    public class EveningRepository : IEveningRepository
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
        public EveningRepository(SipAndTellContext context)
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
        public void Add(Evening evening)
        {
            _context.Evenings.Add(evening);
        }

        /// <inheritdoc />
        public void Remove(Evening evening)
        {
            _context.Evenings.Remove(evening);
        }

        /// <inheritdoc />
        public Task<List<Evening>> ListByTeaAsync(Guid teaId, CancellationToken cancellationToken = default)
        {
            return _context.Evenings.Where(e => e.TeaId == teaId).ToListAsync(cancellationToken);
        }

        /// <inheritdoc />
        public Task<Evening?> GetOwnedAsync(Guid id, long ownerId, CancellationToken cancellationToken = default)
        {
            return _context.Evenings.FirstOrDefaultAsync(e => e.Id == id && e.OwnerId == ownerId, cancellationToken);
        }

        #endregion Methods
    }
}
