using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace SipAndTell.Infrastructure
{
    /// <summary>
    /// Creates the context for the EF tools. The connection string comes from the environment, a local placeholder is enough to write migrations.
    /// </summary>
    public class SipAndTellContextFactory : IDesignTimeDbContextFactory<SipAndTellContext>
    {
        #region Methods

        /// <inheritdoc />
        public SipAndTellContext CreateDbContext(string[] args)
        {
            var connection = Environment.GetEnvironmentVariable("ConnectionStrings__Default") ?? "Host=localhost;Database=sipandtell";
            return new SipAndTellContext(new DbContextOptionsBuilder<SipAndTellContext>().UseNpgsql(connection).Options);
        }

        #endregion Methods
    }
}
