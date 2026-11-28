using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Photos.Models.Entities;
using SipAndTell.Application.Photos.Repositories;

namespace SipAndTell.Infrastructure.Photos.Repositories
{
    /// <summary>
    /// Photo repository over the database
    /// </summary>
    public class PhotoRepository : IPhotoRepository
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
        public PhotoRepository(SipAndTellContext context)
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
        public void Add(Photo photo)
        {
            _context.Photos.Add(photo);
        }

        /// <inheritdoc />
        public void Remove(Photo photo)
        {
            _context.Photos.Remove(photo);
        }

        /// <inheritdoc />
        public Task<List<Photo>> ListOwnedAsync(Guid subjectId, long ownerId, CancellationToken cancellationToken = default)
        {
            return _context.Photos.Where(p => p.SubjectId == subjectId && p.OwnerId == ownerId).ToListAsync(cancellationToken);
        }

        #endregion Methods
    }
}
