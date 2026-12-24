using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Drafts.Commands;
using SipAndTell.Application.Drafts.Exceptions;
using SipAndTell.Application.Drafts.Services;
using SipAndTell.Server.Auth;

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

        /// <summary>
        /// How many files a person may send
        /// </summary>
        private readonly IAiQuota _quota;

        /// <summary>
        /// Command mediator
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Draft reading
        /// </summary>
        private readonly IDraftQuery _query;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="ai">Photo and story analysis</param>
        /// <param name="quota">How many files a person may send</param>
        /// <param name="mediator">Command mediator</param>
        /// <param name="query">Draft reading</param>
        public DraftsController(IAiDraftService ai, IAiQuota quota, IMediator mediator, IDraftQuery query)
        {
            _ai = ai ?? throw new ArgumentNullException(nameof(ai));
            _quota = quota ?? throw new ArgumentNullException(nameof(quota));
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _query = query ?? throw new ArgumentNullException(nameof(query));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// The user's drafts made by the bot
        /// </summary>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<IActionResult> List(CancellationToken cancellationToken = default)
        {
            return Ok(await _query.ListAsync(HttpContext.GetTelegramUser().Id, cancellationToken));
        }

        /// <summary>
        /// Removes a draft
        /// </summary>
        /// <param name="id">Draft identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken = default)
        {
            try
            {
                await _mediator.Send(new DeleteDraftCommand(HttpContext.GetTelegramUser().Id, id), cancellationToken);
                return NoContent();
            }
            catch (DraftNotFoundException)
            {
                return NotFound();
            }
        }

        /// <summary>
        /// Analyses a photo of tea
        /// </summary>
        /// <param name="file">Photo</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("photo")]
        [RequestSizeLimit(MaxFileBytes)]
        public async Task<IActionResult> Photo(IFormFile file, CancellationToken cancellationToken = default)
        {
            return await AnalyseAsync(file, _ai.FromPhotoAsync, cancellationToken);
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
            return await AnalyseAsync(file, _ai.FromVoiceAsync, cancellationToken);
        }

        /// <summary>
        /// Analyses a file unless the person's quota is used up
        /// </summary>
        private async Task<IActionResult> AnalyseAsync(IFormFile file, Func<Stream, CancellationToken, Task<DraftResult>> analyse, CancellationToken cancellationToken)
        {
            if (!_quota.TryTake(HttpContext.GetTelegramUser().Id))
            {
                return StatusCode(StatusCodes.Status429TooManyRequests);
            }

            await using var stream = file.OpenReadStream();
            return Ok(await analyse(stream, cancellationToken));
        }

        #endregion Methods
    }
}
