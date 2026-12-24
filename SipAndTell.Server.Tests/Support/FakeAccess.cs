using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Ai.Services;

namespace SipAndTell.Server.Tests.Support
{
    /// <summary>
    /// Access and quota with a fixed answer
    /// </summary>
    internal sealed class FakeAccess : IAccessPolicy, IAiQuota
    {
        #region Properties

        /// <summary>
        /// Whether people are let in
        /// </summary>
        public bool Allowed { get; init; } = true;

        /// <summary>
        /// Whether the quota still has room
        /// </summary>
        public bool HasQuota { get; init; } = true;

        #endregion Properties

        #region Methods

        /// <inheritdoc />
        public Task<bool> IsAllowedAsync(long userId, CancellationToken cancellationToken = default) => Task.FromResult(Allowed);

        /// <inheritdoc />
        public bool TryTake(long userId) => HasQuota;

        #endregion Methods
    }
}
