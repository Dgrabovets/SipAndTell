namespace SipAndTell.Server.Tests.Auth
{
    /// <summary>
    /// Time source that always returns the same moment
    /// </summary>
    internal sealed class FixedTime : TimeProvider
    {
        #region Fields

        private readonly DateTimeOffset _now;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the time source
        /// </summary>
        /// <param name="now">The current moment</param>
        public FixedTime(DateTimeOffset now)
        {
            _now = now;
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public override DateTimeOffset GetUtcNow() => _now;

        #endregion Methods
    }
}
