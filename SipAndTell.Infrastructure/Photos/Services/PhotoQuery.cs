using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Photos.Models.Enums;
using SipAndTell.Application.Photos.Services;

namespace SipAndTell.Infrastructure.Photos.Services
{
    /// <summary>
    /// Photo reading from the database
    /// </summary>
    public class PhotoQuery : IPhotoQuery
    {
        #region Fields

        /// <summary>
        /// Database context
        /// </summary>
        private readonly SipAndTellContext _context;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the query
        /// </summary>
        /// <param name="context">Database context</param>
        public PhotoQuery(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public Task<byte[]?> GetAsync(Guid subjectId, long ownerId, PhotoKind kind, CancellationToken cancellationToken = default)
        {
            return _context.Photos.AsNoTracking()
                .Where(p => p.SubjectId == subjectId && p.OwnerId == ownerId && p.Kind == kind)
                .Select(p => (byte[]?)p.Data)
                .FirstOrDefaultAsync(cancellationToken);
        }

        #endregion Methods
    }
}
