using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Evenings.Models.Entities;

namespace SipAndTell.Infrastructure
{
    /// <summary>
    /// Database context and unit of work of the application
    /// </summary>
    public class SipAndTellContext : DbContext, IUnitOfWork
    {
        #region Constructor

        /// <summary>
        /// Creates the context
        /// </summary>
        /// <param name="options">Context options</param>
        public SipAndTellContext(DbContextOptions<SipAndTellContext> options) : base(options)
        {
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Catalog teas
        /// </summary>
        public DbSet<Tea> Teas => Set<Tea>();

        /// <summary>
        /// Users' tea sessions
        /// </summary>
        public DbSet<Evening> Evenings => Set<Evening>();

        #endregion Properties

        #region Methods

        /// <inheritdoc />
        public async Task<bool> SaveEntitiesAsync(CancellationToken cancellationToken = default)
        {
            await SaveChangesAsync(cancellationToken);
            return true;
        }

        /// <inheritdoc />
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(SipAndTellContext).Assembly);
        }

        #endregion Methods
    }
}
