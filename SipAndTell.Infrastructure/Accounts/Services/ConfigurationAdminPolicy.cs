using Microsoft.Extensions.Configuration;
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
        public ConfigurationAdminPolicy(IConfiguration configuration)
        {
            ArgumentNullException.ThrowIfNull(configuration);
            _ids = (configuration["Moderation:AdminIds"] ?? string.Empty)
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(long.Parse)
                .ToHashSet();
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public bool IsAdmin(long userId) => _ids.Contains(userId);

        #endregion Methods
    }
}
