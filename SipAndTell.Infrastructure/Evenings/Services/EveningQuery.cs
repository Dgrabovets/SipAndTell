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
        public async Task<IReadOnlyList<EveningDto>> ListAsync(long ownerId, int limit, int offset = 0, CancellationToken cancellationToken = default)
        {
            var own = await (
                from evening in _context.Evenings.AsNoTracking()
                where evening.OwnerId == ownerId
                join tea in _context.Teas.AsNoTracking() on evening.TeaId equals tea.Id
                orderby evening.DrankAt descending, evening.Id
                select new { Evening = evening, Tea = tea })
                .Skip(Math.Max(offset, 0))
                .Take(Math.Clamp(limit, 1, MaxLimit))
                .ToListAsync(cancellationToken);

            var friends = await FriendRatingsAsync(ownerId, own.Select(row => row.Tea.NormalizedName).Distinct().ToList(), cancellationToken);

            // Only the kinds are read here, the files are downloaded one by one.
            var ids = own.Select(row => row.Evening.Id).ToList();
            var photos = (await _context.Photos.AsNoTracking()
                .Where(p => p.OwnerId == ownerId && ids.Contains(p.SubjectId))
                .Select(p => new { p.SubjectId, p.Kind })
                .ToListAsync(cancellationToken))
                .ToLookup(p => p.SubjectId, p => p.Kind);

            return own
                .Select(row => new EveningDto(row.Evening.Id, row.Tea.Id, row.Tea.Name, row.Tea.Type, row.Tea.About, row.Evening.Score, row.Evening.Place,
                    row.Evening.Time, row.Evening.Mood, row.Evening.Effects, row.Evening.Review, row.Evening.DrankAt, friends[row.Tea.NormalizedName].ToList(), photos[row.Evening.Id].Order().ToList()))
                .ToList();
        }

        /// <summary>
        /// Latest rating of each friend for each of the teas, matched by tea name
        /// </summary>
        private async Task<ILookup<string, FriendRatingDto>> FriendRatingsAsync(long userId, IReadOnlyList<string> teaNames, CancellationToken cancellationToken)
        {
            var friendIds = _context.Friendships.Where(f => f.UserId == userId || f.FriendId == userId).Select(f => f.UserId == userId ? f.FriendId : f.UserId);
            var rows = await (
                from evening in _context.Evenings.AsNoTracking()
                where friendIds.Contains(evening.OwnerId)
                join tea in _context.Teas.AsNoTracking() on evening.TeaId equals tea.Id
                where teaNames.Contains(tea.NormalizedName)
                join user in _context.Users.AsNoTracking() on evening.OwnerId equals user.Id
                select new { tea.NormalizedName, evening.OwnerId, user.FirstName, evening.Score, evening.Effects, evening.DrankAt })
                .ToListAsync(cancellationToken);

            return rows
                .GroupBy(row => (row.OwnerId, row.NormalizedName))
                .Select(group => group.OrderByDescending(row => row.DrankAt).ToList())
                .OrderBy(sessions => sessions[0].FirstName)
                // The effects are the latest ones, the score is the latest that was given: a session may have none.
                .ToLookup(sessions => sessions[0].NormalizedName, sessions => new FriendRatingDto(sessions[0].OwnerId, sessions[0].FirstName,
                    sessions.Select(row => row.Score).FirstOrDefault(score => score is not null), sessions[0].Effects));
        }

        #endregion Methods
    }
}
