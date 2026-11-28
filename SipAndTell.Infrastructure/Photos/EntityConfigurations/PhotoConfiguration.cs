using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SipAndTell.Application.Photos.Models.Entities;

namespace SipAndTell.Infrastructure.Photos.EntityConfigurations
{
    /// <summary>
    /// Table of photos. A photo belongs to a tea session or to a draft, so the command handlers remove it with its owner row.
    /// </summary>
    public class PhotoConfiguration : IEntityTypeConfiguration<Photo>
    {
        #region Methods

        /// <inheritdoc />
        public void Configure(EntityTypeBuilder<Photo> builder)
        {
            builder.ToTable("photos");
            builder.HasKey(p => new { p.SubjectId, p.Kind });
            builder.Property(p => p.Data).IsRequired();
        }

        #endregion Methods
    }
}
