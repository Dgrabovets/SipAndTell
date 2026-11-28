using Microsoft.AspNetCore.Mvc;
using SipAndTell.Application.Catalog.Services;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server.Controllers
{
    /// <summary>
    /// Tea catalog: confirmed teas and the user's own pending ones
    /// </summary>
    [ApiController]
    [Route("api/catalog")]
    public class CatalogController : ControllerBase
    {
        #region Fields

        /// <summary>
        /// Catalog reading
        /// </summary>
        private readonly ICatalogQuery _query;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the controller
        /// </summary>
        /// <param name="query">Catalog reading</param>
        public CatalogController(ICatalogQuery query)
        {
            _query = query ?? throw new ArgumentNullException(nameof(query));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Finds a tea by a part of its name
        /// </summary>
        /// <param name="text">Part of the name</param>
        /// <param name="limit">Maximum number to return</param>
        /// <param name="offset">How many to skip, for the next page</param>
        /// <param name="cancellationToken">Cancellation token</param>
        [HttpGet]
        public async Task<IActionResult> Search([FromQuery] string? text, [FromQuery] int limit = 50, [FromQuery] int offset = 0, CancellationToken cancellationToken = default)
        {
            return Ok(await _query.SearchAsync(HttpContext.GetTelegramUser().Id, text, limit, offset, cancellationToken));
        }

        #endregion Methods
    }
}
