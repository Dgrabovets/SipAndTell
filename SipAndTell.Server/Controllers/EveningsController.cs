using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Services;
using SipAndTell.Server.Auth;
using SipAndTell.Server.Models;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Tea sessions of the current user. The controller only passes the request to a command or a query.
    /// </summary>
    [ApiController]
    [Route("api/evenings")]
    public class EveningsController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Command mediator
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Tea session reading
        /// </summary>
        private readonly IEveningQuery _query;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command mediator</param>
        /// <param name="query">Tea session reading</param>
        public EveningsController(IMediator mediator, IEveningQuery query)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _query = query ?? throw new ArgumentNullException(nameof(query));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// The user's own tea sessions, newest first
        /// </summary>
        /// <param name="limit">Maximum number to return</param>
        /// <param name="offset">How many to skip, for the next page</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<IActionResult> List([FromQuery] int limit = 50, [FromQuery] int offset = 0, CancellationToken cancellationToken = default)
        {
            return Ok(await _query.ListAsync(HttpContext.GetTelegramUser().Id, limit, offset, cancellationToken));
        }

        /// <summary>
        /// Adds a tea session
        /// </summary>
        /// <param name="request">Tea session data</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateEveningRequest request, CancellationToken cancellationToken = default)
        {
            try
            {
                var command = new CreateEveningCommand(
                    HttpContext.GetTelegramUser().Id,
                    request.TeaId,
                    request.NewTeaName,
                    request.NewTeaType,
                    request.Score,
                    request.Place,
                    request.Time,
                    request.Mood,
                    request.Effects,
                    request.Review ?? string.Empty,
                    request.DrankAt ?? DateTimeOffset.UtcNow,
                    request.DraftId,
                    request.Id);
                var id = await _mediator.Send(command, cancellationToken);
                return CreatedAtAction(nameof(List), null, new { id });
            }
            catch (TeaNotFoundException)
            {
                return NotFound();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /// <summary>
        /// Edits the user's own tea session
        /// </summary>
        /// <param name="id">Tea session identifier</param>
        /// <param name="request">New values</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEveningRequest request, CancellationToken cancellationToken = default)
        {
            try
            {
                var command = new UpdateEveningCommand(HttpContext.GetTelegramUser().Id, id, request.Score, request.Place, request.Time, request.Mood, request.Effects, request.Review ?? string.Empty);
                await _mediator.Send(command, cancellationToken);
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

        /// <summary>
        /// Deletes the user's own tea session
        /// </summary>
        /// <param name="id">Tea session identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken = default)
        {
            try
            {
                await _mediator.Send(new DeleteEveningCommand(HttpContext.GetTelegramUser().Id, id), cancellationToken);
                return NoContent();
            }
            catch (EveningNotFoundException)
            {
                return NotFound();
            }
        }

        #endregion Methods
    }
}
