using System.Threading.RateLimiting;
using SipAndTell.Application.Ai.Services;

namespace SipAndTell.Server.Limits
{
    /// <summary>
    /// Quota kept in memory, a restart clears it
    /// </summary>
    public sealed class AiQuota : IAiQuota, IDisposable
    {
        #region Constants

        /// <summary>
        /// Analyses per person per hour: more than an evening of tea needs
        /// </summary>
        public const int FILES_PER_HOUR = 30;

        /// <summary>
        /// Parts of the hour, the quota returns part by part
        /// </summary>
        private const int SEGMENTS = 6;

        #endregion Constants

        #region Fields

        /// <summary>
        /// A separate counter for every person
        /// </summary>
        private readonly PartitionedRateLimiter<long> _limiter = PartitionedRateLimiter.Create<long, long>(userId =>
            RateLimitPartition.GetSlidingWindowLimiter(userId, _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = FILES_PER_HOUR,
                Window = TimeSpan.FromHours(1),
                SegmentsPerWindow = SEGMENTS
            }));

        #endregion Fields

        #region Methods

        /// <inheritdoc />
        public bool TryTake(long userId)
        {
            using var lease = _limiter.AttemptAcquire(userId);
            return lease.IsAcquired;
        }

        /// <inheritdoc />
        public void Dispose()
        {
            _limiter.Dispose();
        }

        #endregion Methods
    }
}
