using MediatR;
using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Models.Dto;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// The current user's profile. The first request creates the user.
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

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="mediator">Command mediator</param>
        /// <param name="admins">Who may check teas</param>
        public MeController(IMediator mediator, IAdminPolicy admins)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            _admins = admins ?? throw new ArgumentNullException(nameof(admins));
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
            return new ProfileDto(user.Id, user.FirstName, code, _admins.IsAdmin(user.Id));
        }

        #endregion Methods
    }
}
