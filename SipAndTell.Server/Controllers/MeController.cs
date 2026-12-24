using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Models.Dto;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// The current user's profile. The first request of an administrator creates the user, others are created by an invite.
    /// </summary>
    [ApiController]
    [Route("api/me")]
    public class MeController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Command mediator
        /// </summary>
        private readonly IMediator _mediator;

        /// <summary>
        /// Who may check teas
        /// </summary>
        private readonly IAdminPolicy _admins;

        /// <summary>
        /// Photo and story analysis
        /// </summary>
        private readonly IAiDraftService _ai;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command mediator</param>
        /// <param name="admins">Who may check teas</param>
        /// <param name="ai">Photo and story analysis</param>
        public MeController(IMediator mediator, IAdminPolicy admins, IAiDraftService ai)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _admins = admins ?? throw new ArgumentNullException(nameof(admins));
            _ai = ai ?? throw new ArgumentNullException(nameof(ai));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Returns the profile
        /// </summary>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<ProfileDto> Get(CancellationToken cancellationToken = default)
        {
            var user = HttpContext.GetTelegramUser();
            var code = await _mediator.Send(new EnsureUserCommand(user.Id, user.FirstName), cancellationToken);
            return new ProfileDto(user.Id, user.FirstName, code, _admins.IsAdmin(user.Id), _ai.IsSimulated);
        }

        #endregion Methods
    }
}
