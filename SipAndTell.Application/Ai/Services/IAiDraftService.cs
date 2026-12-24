using SipAndTell.Application.Ai.Models;

namespace SipAndTell.Application.Ai.Services
{
    /// <summary>
    /// Turns a photo or a story into a tea session draft
    /// </summary>
    public interface IAiDraftService
    {
        /// <summary>
        /// Whether the answers are samples and not an analysis. The app and the bot say so to the person.
        /// </summary>
        bool IsSimulated { get; }

        /// <summary>
        /// Analyses a photo of tea: the package gives the name and type, a photo of the brew only allows a guess at the type
        /// </summary>
        /// <param name="photo">Photo content</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The draft</returns>
        Task<DraftResult> FromPhotoAsync(Stream photo, CancellationToken cancellationToken = default);

        /// <summary>
        /// Transcribes a story (voice or the sound of a video) and splits it into fields. The story stays in the person's words.
        /// </summary>
        /// <param name="audio">Recording content</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>The draft</returns>
        Task<DraftResult> FromVoiceAsync(Stream audio, CancellationToken cancellationToken = default);
    }
}
