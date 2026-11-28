using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SipAndTell.Application.Accounts.Models.Entities;

namespace SipAndTell.Infrastructure.Accounts.EntityConfigurations
{
    /// <summary>
    /// Friendship table configuration
    /// </summary>
    public class FriendshipConfiguration : IEntityTypeConfiguration<Friendship>
    {
        #region Methods

        /// <inheritdoc />
        public void Configure(EntityTypeBuilder<Friendship> builder)
        {
            builder.ToTable("friendships");
            builder.HasKey(f => new { f.UserId, f.FriendId });
            builder.HasOne<User>().WithMany().HasForeignKey(f => f.UserId).OnDelete(DeleteBehavior.Cascade);
            builder.HasOne<User>().WithMany().HasForeignKey(f => f.FriendId).OnDelete(DeleteBehavior.Cascade);
            builder.HasIndex(f => f.FriendId);
        }

        #endregion Methods
    }
}
