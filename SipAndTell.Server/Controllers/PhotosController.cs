using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Photos.Commands;
using SipAndTell.Application.Photos.Models.Entities;
using SipAndTell.Application.Photos.Models.Enums;
using SipAndTell.Application.Photos.Services;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Photos of the user's own tea sessions and drafts
    /// </summary>
    [ApiController]
    [Route("api")]
    public class PhotosController : ControllerBase
    {
        #region Constants

        /// <summary>
        /// The photo plus the upload wrapper
        /// </summary>
        private const long MaxRequestBytes = Photo.MaxBytes + 100_000;

        #endregion Constants

        #region Fields

        /// <summary>
        /// Command dispatcher
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Photo reading
        /// </summary>
        private readonly IPhotoQuery _query;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command dispatcher</param>
        /// <param name="query">Photo reading</param>
        public PhotosController(IMediator mediator, IPhotoQuery query)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _query = query ?? throw new ArgumentNullException(nameof(query));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// A photo of a tea session
        /// </summary>
        /// <param name="id">Tea session</param>
        /// <param name="kind">What the photo shows</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet("evenings/{id:guid}/photos/{kind}")]
        public Task<IActionResult> Get(Guid id, PhotoKind kind, CancellationToken cancellationToken = default) => Read(id, kind, cancellationToken);

        /// <summary>
        /// The photo the bot saved with a draft
        /// </summary>
        /// <param name="id">Draft</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet("drafts/{id:guid}/photo")]
        public Task<IActionResult> GetDraft(Guid id, CancellationToken cancellationToken = default) => Read(id, PhotoKind.Package, cancellationToken);

        /// <summary>
        /// Puts or replaces a photo
        /// </summary>
        /// <param name="id">Tea session</param>
        /// <param name="kind">What the photo shows</param>
        /// <param name="file">JPEG file</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPut("evenings/{id:guid}/photos/{kind}")]
        [RequestSizeLimit(MaxRequestBytes)]
        public async Task<IActionResult> Put(Guid id, PhotoKind kind, IFormFile file, CancellationToken cancellationToken = default)
        {
            using var buffer = new MemoryStream();
            await file.CopyToAsync(buffer, cancellationToken);
            return await Set(id, kind, buffer.ToArray(), cancellationToken);
        }

        /// <summary>
        /// Removes a photo
        /// </summary>
        /// <param name="id">Tea session</param>
        /// <param name="kind">What the photo shows</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpDelete("evenings/{id:guid}/photos/{kind}")]
        public Task<IActionResult> Delete(Guid id, PhotoKind kind, CancellationToken cancellationToken = default) => Set(id, kind, null, cancellationToken);

        /// <summary>
        /// Answers with the file or 404
        /// </summary>
        private async Task<IActionResult> Read(Guid subjectId, PhotoKind kind, CancellationToken cancellationToken)
        {
            var data = await _query.GetAsync(subjectId, HttpContext.GetTelegramUser().Id, kind, cancellationToken);
            return data is null ? NotFound() : File(data, "image/jpeg");
        }

        /// <summary>
        /// Sends the change of a photo
        /// </summary>
        private async Task<IActionResult> Set(Guid eveningId, PhotoKind kind, byte[]? data, CancellationToken cancellationToken)
        {
            if (!Enum.IsDefined(kind))
            {
                return NotFound();
            }

            try
            {
                await _mediator.Send(new SetPhotoCommand(HttpContext.GetTelegramUser().Id, eveningId, kind, data), cancellationToken);
                return NoContent();
            }
            catch (EveningNotFoundException)
            {
                return NotFound();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        #endregion Methods
    }
}
