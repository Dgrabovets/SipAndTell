using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Catalog.Models.Dto;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Catalog.Services;

namespace SipAndTell.Infrastructure.Catalog.Services
{
    /// <summary>
    /// Reads the catalog: the shared list holds confirmed teas only, a pending tea is visible to its author alone
    /// </summary>
    public class CatalogQuery : ICatalogQuery
    {
        #region Constants

        /// <summary>
        /// Largest number of teas in a response
        /// </summary>
        private const int MaxLimit = 100;

        #endregion Constants

        #region Fields

        /// <summary>
        /// Database context
        /// </summary>
        private readonly SipAndTellContext _context;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the service
        /// </summary>
        /// <param name="context">Database context</param>
        public CatalogQuery(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<IReadOnlyList<TeaDto>> SearchAsync(long userId, string? text, int limit, int offset = 0, CancellationToken cancellationToken = default)
        {
            var query = _context.Teas.AsNoTracking().Where(t => t.Status == CatalogStatus.Confirmed || t.OwnerId == userId);
            if (!string.IsNullOrWhiteSpace(text))
            {
                var normalized = Tea.Normalize(text);
                query = query.Where(t => t.NormalizedName.Contains(normalized));
            }

            return await query
                .OrderBy(t => t.NormalizedName)
                .ThenBy(t => t.Id)
                .Skip(Math.Max(offset, 0))
                .Take(Math.Clamp(limit, 1, MaxLimit))
                .Select(t => new TeaDto(t.Id, t.Name, t.Type, t.Status, t.About))
                .ToListAsync(cancellationToken);
        }

        /// <inheritdoc />
        public async Task<IReadOnlyList<TeaDto>> ListPendingAsync(int limit, CancellationToken cancellationToken = default)
        {
            return await _context.Teas.AsNoTracking()
                .Where(t => t.Status == CatalogStatus.Pending)
                .OrderBy(t => t.NormalizedName)
                .Take(Math.Clamp(limit, 1, MaxLimit))
                .Select(t => new TeaDto(t.Id, t.Name, t.Type, t.Status, t.About))
                .ToListAsync(cancellationToken);
        }

        #endregion Methods
    }
}
