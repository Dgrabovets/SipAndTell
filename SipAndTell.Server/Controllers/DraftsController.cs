using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Ai.Services;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Tea session draft from a photo or a story sent by the app. The uploaded file is not stored.
    /// </summary>
    [ApiController]
    [Route("api/drafts")]
    public class DraftsController : ControllerBase
    {
        #region Constants

        /// <summary>
        /// Largest file in bytes
        /// </summary>
        private const long MaxFileBytes = 15_000_000;

        #endregion Constants

        #region Fields

        /// <summary>
        /// Photo and story analysis
        /// </summary>
        private readonly IAiDraftService _ai;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="ai">Photo and story analysis</param>
        public DraftsController(IAiDraftService ai)
        {
            _ai = ai ?? throw new ArgumentNullException(nameof(ai));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Analyses a photo of tea
        /// </summary>
        /// <param name="file">Photo</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("photo")]
        [RequestSizeLimit(MaxFileBytes)]
        public async Task<IActionResult> Photo(IFormFile file, CancellationToken cancellationToken = default)
        {
            await using var stream = file.OpenReadStream();
            return Ok(await _ai.FromPhotoAsync(stream, cancellationToken));
        }

        /// <summary>
        /// Analyses a voice story or the sound of a video
        /// </summary>
        /// <param name="file">Recording</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("voice")]
        [RequestSizeLimit(MaxFileBytes)]
        public async Task<IActionResult> Voice(IFormFile file, CancellationToken cancellationToken = default)
        {
            await using var stream = file.OpenReadStream();
            return Ok(await _ai.FromVoiceAsync(stream, cancellationToken));
        }

        #endregion Methods
    }
}
