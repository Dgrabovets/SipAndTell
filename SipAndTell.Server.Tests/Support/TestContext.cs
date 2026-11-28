using Microsoft.EntityFrameworkCore;
using SipAndTell.Infrastructure;

namespace SipAndTell.Server.Tests.Support
{
    /// <summary>
    /// In-memory database context for tests, each test gets its own database
    /// </summary>
    internal static class TestContext
    {
        #region Methods

        /// <summary>
        /// Creates a context with an empty database
        /// </summary>
        /// <returns>The context</returns>
        public static SipAndTellContext Create()
        {
            var options = new DbContextOptionsBuilder<SipAndTellContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
            return new SipAndTellContext(options);
        }

        #endregion Methods
    }
}
