using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Evenings.Models.Dto;
using SipAndTell.Application.Evenings.Services;

namespace SipAndTell.Infrastructure.Evenings.Services
{
    /// <summary>
    /// Reads tea sessions: own ones only, newest first
    /// </summary>
    public class EveningQuery : IEveningQuery
    {
        #region Constants

        /// <summary>
        /// Largest number of tea sessions in a response
        /// </summary>
        private const int MaxLimit = 200;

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
        public EveningQuery(SipAndTellContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<IReadOnlyList<EveningDto>> ListAsync(long ownerId, int limit, CancellationToken cancellationToken = default)
        {
            return await (
                from evening in _context.Evenings.AsNoTracking()
                where evening.OwnerId == ownerId
                join tea in _context.Teas.AsNoTracking() on evening.TeaId equals tea.Id
                orderby evening.DrankAt descending
                select new EveningDto(evening.Id, tea.Id, tea.Name, tea.Type, evening.Score, evening.Place, evening.Time, evening.Mood, evening.Effects, evening.Review, evening.DrankAt))
                .Take(Math.Clamp(limit, 1, MaxLimit))
                .ToListAsync(cancellationToken);
        }

        #endregion Methods
    }
}
