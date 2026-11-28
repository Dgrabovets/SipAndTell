using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Exceptions;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Server.Auth;
using SipAndTell.Server.Models;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Friends of the current user
    /// </summary>
    [ApiController]
    [Route("api/friends")]
    public class FriendsController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Command mediator
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Friend list reading
        /// </summary>
        private readonly IFriendQuery _query;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command mediator</param>
        /// <param name="query">Friend list reading</param>
        public FriendsController(IMediator mediator, IFriendQuery query)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _query = query ?? throw new ArgumentNullException(nameof(query));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Lists friends
        /// </summary>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<IActionResult> List(CancellationToken cancellationToken = default)
        {
            return Ok(await _query.ListAsync(HttpContext.GetTelegramUser().Id, cancellationToken));
        }

        /// <summary>
        /// Accepts an invite
        /// </summary>
        /// <param name="request">Invite code</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpPost("accept")]
        public async Task<IActionResult> Accept([FromBody] AcceptInviteRequest request, CancellationToken cancellationToken = default)
        {
            var user = HttpContext.GetTelegramUser();
            try
            {
                return Ok(await _mediator.Send(new AcceptInviteCommand(user.Id, user.FirstName, request.Code), cancellationToken));
            }
            catch (InviteNotFoundException)
            {
                return NotFound();
            }
        }

        /// <summary>
        /// Removes a friend
        /// </summary>
        /// <param name="id">Friend identifier</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Remove(long id, CancellationToken cancellationToken = default)
        {
            await _mediator.Send(new RemoveFriendCommand(HttpContext.GetTelegramUser().Id, id), cancellationToken);
            return NoContent();
        }

        #endregion Methods
    }
}
