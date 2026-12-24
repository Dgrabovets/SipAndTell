using SipAndTell.Application.Accounts.Services;

namespace SipAndTell.Server.Auth
{
    /// <summary>
    /// Lets only members use /api, anyone else gets 403. The one open action is accepting an invite, which makes a person a member.
    /// </summary>
    public class InviteOnlyMiddleware
    {
        #region Fields

        /// <summary>
        /// Next request handler
        /// </summary>
        private readonly RequestDelegate _next;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="next">Next request handler</param>
        public InviteOnlyMiddleware(RequestDelegate next)
        {
            _next = next ?? throw new ArgumentNullException(nameof(next));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Handles the request
        /// </summary>
        /// <param name="context">Request context, the Telegram check is already done</param>
        /// <param name="access">Who is let in</param>
        public async Task InvokeAsync(HttpContext context, IAccessPolicy access)
        {
            var path = context.Request.Path;
            if (path.StartsWithSegments("/api")
                && !path.StartsWithSegments("/api/friends/accept")
                && !await access.IsAllowedAsync(context.GetTelegramUser().Id, context.RequestAborted))
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }

            await _next(context);
        }

        #endregion Methods
    }
}
