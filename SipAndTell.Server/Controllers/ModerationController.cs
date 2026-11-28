using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Catalog.Commands;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Services;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Checking new teas. Everyone except administrators gets 403.
    /// </summary>
    [ApiController]
    [Route("api/moderation/teas")]
    public class ModerationController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Command mediator
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Catalog reading
        /// </summary>
        private readonly ICatalogQuery _query;

        /// <summary>
        /// Who may check teas
        /// </summary>
        private readonly IAdminPolicy _admins;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command mediator</param>
        /// <param name="query">Catalog reading</param>
        /// <param name="admins">Who may check teas</param>
        public ModerationController(IMediator mediator, ICatalogQuery query, IAdminPolicy admins)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _query = query ?? throw new ArgumentNullException(nameof(query));
            _admins = admins ?? throw new ArgumentNullException(nameof(admins));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Teas waiting for a check
        /// </summary>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<IActionResult> Pending(CancellationToken cancellationToken = default)
        {
            if (!_admins.IsAdmin(HttpContext.GetTelegramUser().Id))
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }

            return Ok(await _query.ListPendingAsync(100, cancellationToken));
        }

        /// <summary>
        /// Approves a tea
        /// </summary>
        /// <param name="id">Tea identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("{id:guid}/approve")]
        public Task<IActionResult> Approve(Guid id, CancellationToken cancellationToken = default) => Decide(id, true, cancellationToken);

        /// <summary>
        /// Rejects a tea
        /// </summary>
        /// <param name="id">Tea identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("{id:guid}/reject")]
        public Task<IActionResult> Reject(Guid id, CancellationToken cancellationToken = default) => Decide(id, false, cancellationToken);

        /// <summary>
        /// Sends the decision
        /// </summary>
        private async Task<IActionResult> Decide(Guid teaId, bool approve, CancellationToken cancellationToken)
        {
            try
            {
                await _mediator.Send(new ModerateTeaCommand(HttpContext.GetTelegramUser().Id, teaId, approve), cancellationToken);
                return NoContent();
            }
            catch (AdminRequiredException)
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }
            catch (TeaNotFoundException)
            {
                return NotFound();
            }
        }

        #endregion Methods
    }
}
