using SipAndTell.Application.Auth.Services;

namespace SipAndTell.Server.Auth
{
    /// <summary>
    /// Telegram check for requests to /api: the header Authorization: tma initData. Without a valid signature the answer is 401.
    /// </summary>
    public class TelegramAuthMiddleware
    {
        #region Constants

        /// <summary>
        /// Start of the Authorization header value
        /// </summary>
        private const string Scheme = "tma ";

        #endregion Constants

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
        public TelegramAuthMiddleware(RequestDelegate next)
        {
            _next = next ?? throw new ArgumentNullException(nameof(next));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Handles the request
        /// </summary>
        /// <param name="context">Request context</param>
        /// <param name="auth">Telegram data check</param>
        public async Task InvokeAsync(HttpContext context, ITelegramAuth auth)
        {
            if (!context.Request.Path.StartsWithSegments("/api"))
            {
                await _next(context);
                return;
            }

            var header = context.Request.Headers.Authorization.ToString();
            var user = header.StartsWith(Scheme, StringComparison.OrdinalIgnoreCase) ? auth.Validate(header[Scheme.Length..]) : null;
            if (user is null)
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return;
            }

            context.SetTelegramUser(user);
            await _next(context);
        }

        #endregion Methods
    }
}
