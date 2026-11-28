using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Exceptions;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Infrastructure;
using SipAndTell.Infrastructure.Accounts.CommandHandlers;
using SipAndTell.Infrastructure.Accounts.Repositories;
using SipAndTell.Infrastructure.Accounts.Services;
using SipAndTell.Infrastructure.Evenings.Services;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Accounts
{
    /// <summary>
    /// Friends: invites, and what friends can see about each other
    /// </summary>
    public class FriendsTests
    {
        #region Methods

        private static async Task<(SipAndTellContext Context, User Inviter)> WithInviterAsync()
        {
            var context = TestContext.Create();
            var inviter = new User(1, "Аня");
            context.Users.Add(inviter);
            await context.SaveChangesAsync();
            return (context, inviter);
        }

        private static AcceptInviteCommandHandler Accept(SipAndTellContext context) => new(new UserRepository(context), new FriendshipRepository(context));

        /// <summary>
        /// Accepting an invite makes both people friends, and accepting twice adds nothing
        /// </summary>
        [Fact]
        public async Task Accept_Twice_CreatesOneFriendshipSeenByBoth()
        {
            var (context, inviter) = await WithInviterAsync();

            await Accept(context).Handle(new AcceptInviteCommand(2, "Макс", inviter.InviteCode), default);
            await Accept(context).Handle(new AcceptInviteCommand(2, "Макс", inviter.InviteCode), default);

            Assert.Single(context.Friendships);
            Assert.Equal("Макс", Assert.Single(await new FriendQuery(context).ListAsync(1)).FirstName);
            Assert.Equal("Аня", Assert.Single(await new FriendQuery(context).ListAsync(2)).FirstName);
        }

        /// <summary>
        /// An unknown code and one's own code are rejected
        /// </summary>
        [Fact]
        public async Task Accept_UnknownOrOwnCode_Throws()
        {
            var (context, inviter) = await WithInviterAsync();

            await Assert.ThrowsAsync<InviteNotFoundException>(() => Accept(context).Handle(new AcceptInviteCommand(2, "Макс", "nope"), default));
            await Assert.ThrowsAsync<InviteNotFoundException>(() => Accept(context).Handle(new AcceptInviteCommand(1, "Аня", inviter.InviteCode), default));
            Assert.Empty(context.Friendships);
        }

        /// <summary>
        /// A rating of the same tea is visible only to friends, the latest one, and disappears after removal
        /// </summary>
        [Fact]
        public async Task Ratings_AreVisibleOnlyWhileFriends()
        {
            var (context, inviter) = await WithInviterAsync();
            context.Users.Add(new User(3, "Чужой"));
            var shared = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            context.Teas.Add(shared);
            var now = DateTimeOffset.UtcNow;
            context.Evenings.AddRange(
                Samples.MakeEvening(1, shared.Id, now.AddDays(-2), score: 4),
                Samples.MakeEvening(1, shared.Id, now.AddDays(-1), score: 6),
                Samples.MakeEvening(2, shared.Id, now, score: 9),
                Samples.MakeEvening(3, shared.Id, now, score: 1));
            await context.SaveChangesAsync();
            var query = new EveningQuery(context);

            Assert.Empty(Assert.Single(await query.ListAsync(2, 10)).Friends);

            await Accept(context).Handle(new AcceptInviteCommand(2, "Макс", inviter.InviteCode), default);
            var rating = Assert.Single(Assert.Single(await query.ListAsync(2, 10)).Friends);
            Assert.Equal(("Аня", 6), (rating.Name, rating.Score));

            await new RemoveFriendCommandHandler(new FriendshipRepository(context), new UserRepository(context)).Handle(new RemoveFriendCommand(1, 2), default);
            Assert.Empty(Assert.Single(await query.ListAsync(2, 10)).Friends);
        }

        /// <summary>
        /// After removal the old invite link no longer works
        /// </summary>
        [Fact]
        public async Task Remove_ReplacesInviteCodes()
        {
            var (context, inviter) = await WithInviterAsync();
            var oldCode = inviter.InviteCode;
            await Accept(context).Handle(new AcceptInviteCommand(2, "Макс", oldCode), default);

            await new RemoveFriendCommandHandler(new FriendshipRepository(context), new UserRepository(context)).Handle(new RemoveFriendCommand(1, 2), default);

            await Assert.ThrowsAsync<InviteNotFoundException>(() => Accept(context).Handle(new AcceptInviteCommand(2, "Макс", oldCode), default));
            Assert.Empty(context.Friendships);
        }

        /// <summary>
        /// An unrated session does not hide the friend's earlier score, the effects come from the latest session
        /// </summary>
        [Fact]
        public async Task Ratings_KeepTheLastGivenScore()
        {
            var (context, inviter) = await WithInviterAsync();
            var tea = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            context.Teas.Add(tea);
            var now = DateTimeOffset.UtcNow;
            context.Evenings.AddRange(
                Samples.MakeEvening(1, tea.Id, now.AddDays(-1), score: 8),
                Samples.MakeEvening(1, tea.Id, now, score: null),
                Samples.MakeEvening(2, tea.Id, now, score: 5));
            await context.SaveChangesAsync();
            await Accept(context).Handle(new AcceptInviteCommand(2, "Макс", inviter.InviteCode), default);

            var rating = Assert.Single(Assert.Single(await new EveningQuery(context).ListAsync(2, 10)).Friends);

            Assert.Equal(8, rating.Score);
        }

        #endregion Methods
    }
}
