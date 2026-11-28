using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SipAndTell.Application.Accounts.Services;

namespace SipAndTell.Infrastructure.Accounts.Services
{
    /// <summary>
    /// Administrators listed in the setting Moderation:AdminIds as Telegram identifiers separated by commas
    /// </summary>
    public class ConfigurationAdminPolicy : IAdminPolicy
    {
        #region Fields

        /// <summary>
        /// Administrator identifiers
        /// </summary>
        private readonly HashSet<long> _ids;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Reads the list from the settings
        /// </summary>
        /// <param name="configuration">Settings</param>
        public ConfigurationAdminPolicy(IConfiguration configuration, ILogger<ConfigurationAdminPolicy>? logger = null)
        {
            ArgumentNullException.ThrowIfNull(configuration);
            _ids = [];
            foreach (var value in (configuration["Moderation:AdminIds"] ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                // A typo must not stop the whole app: the value is skipped and reported.
                if (long.TryParse(value, out var id))
                {
                    _ids.Add(id);
                }
                else
                {
                    logger?.LogWarning("Moderation:AdminIds has a value that is not a Telegram identifier: {Value}", value);
                }
            }
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public bool IsAdmin(long userId) => _ids.Contains(userId);

        #endregion Methods
    }
}
