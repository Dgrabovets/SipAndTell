using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Ai.Services;

namespace SipAndTell.Server.Tests.Bot
{
    /// <summary>
    /// An AI that always fails
    /// </summary>
    internal sealed class BrokenAi : IAiDraftService
    {
        #region Properties

        /// <inheritdoc />
        public bool IsSimulated => false;

        #endregion Properties

        #region Methods

        /// <inheritdoc />
        public Task<DraftResult> FromPhotoAsync(Stream photo, CancellationToken cancellationToken = default) => throw new InvalidOperationException("сбой");

        /// <inheritdoc />
        public Task<DraftResult> FromVoiceAsync(Stream audio, CancellationToken cancellationToken = default) => throw new InvalidOperationException("сбой");

        #endregion Methods
    }
}
