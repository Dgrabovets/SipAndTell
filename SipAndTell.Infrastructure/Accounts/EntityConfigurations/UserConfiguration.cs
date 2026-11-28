using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SipAndTell.Application.Accounts.Models.Entities;

namespace SipAndTell.Infrastructure.Accounts.EntityConfigurations
{
    /// <summary>
    /// User table configuration
    /// </summary>
    public class UserConfiguration : IEntityTypeConfiguration<User>
    {
        #region Methods

        /// <inheritdoc />
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.ToTable("users");
            builder.HasKey(u => u.Id);
            builder.Property(u => u.Id).ValueGeneratedNever();
            builder.Property(u => u.FirstName).HasMaxLength(200).IsRequired();
            builder.Property(u => u.InviteCode).HasMaxLength(32).IsRequired();
            builder.HasIndex(u => u.InviteCode).IsUnique();
        }

        #endregion Methods
    }
}
