using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SipAndTell.Application.Drafts.Models.Entities;

namespace SipAndTell.Infrastructure.Drafts.EntityConfigurations
{
    /// <summary>
    /// Draft table configuration
    /// </summary>
    public class DraftConfiguration : IEntityTypeConfiguration<Draft>
    {
        #region Methods

        /// <inheritdoc />
        public void Configure(EntityTypeBuilder<Draft> builder)
        {
            builder.ToTable("drafts");
            builder.HasKey(d => d.Id);
            builder.HasIndex(d => new { d.OwnerId, d.CreatedAt });
        }

        #endregion Methods
    }
}
