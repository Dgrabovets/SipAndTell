using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Auth.Models;
using SipAndTell.Infrastructure.Accounts.Services;
using SipAndTell.Server.Auth;
using SipAndTell.Server.Limits;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Accounts
{
    /// <summary>
    /// Who is let into the app, and how much one person may ask of the AI
    /// </summary>
    public class InviteOnlyTests
    {
        #region Methods

        /// <summary>
        /// An administrator and a member get in, a stranger may only accept an invite
        /// </summary>
        [Theory]
        [InlineData(100, "/api/evenings", 200)]
        [InlineData(1, "/api/evenings", 200)]
        [InlineData(7, "/api/evenings", 403)]
        [InlineData(7, "/api/me", 403)]
        [InlineData(7, "/api/drafts/photo", 403)]
        [InlineData(7, "/api/friends", 403)]
        [InlineData(7, "/api/friends/accept", 200)]
        public async Task Invoke_LetsInMembersOnly(long userId, string path, int expected)
        {
            await using var context = TestContext.Create();
            context.Users.Add(new User(1, "Аня"));
            await context.SaveChangesAsync();
            var configuration = new ConfigurationBuilder().AddInMemoryCollection([new("Moderation:AdminIds", "100")]).Build();
            var http = new DefaultHttpContext();
            http.Request.Path = path;
            http.SetTelegramUser(new TelegramUser(userId, "Имя"));

            await new InviteOnlyMiddleware(_ => Task.CompletedTask).InvokeAsync(http, new InviteAccessPolicy(new ConfigurationAdminPolicy(configuration), context));

            Assert.Equal(expected, http.Response.StatusCode);
        }

        /// <summary>
        /// The quota ends for one person and stays whole for another
        /// </summary>
        [Fact]
        public void TryTake_CountsEveryPersonSeparately()
        {
            using var quota = new AiQuota();

            Assert.All(Enumerable.Range(0, AiQuota.FILES_PER_HOUR), _ => Assert.True(quota.TryTake(1)));

            Assert.False(quota.TryTake(1));
            Assert.True(quota.TryTake(2));
        }

        #endregion Methods
    }
}
