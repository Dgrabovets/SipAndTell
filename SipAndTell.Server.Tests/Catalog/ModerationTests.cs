using Microsoft.Extensions.Configuration;
using SipAndTell.Application.Catalog.Commands;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Infrastructure.Accounts.Services;
using SipAndTell.Infrastructure.Ai;
using SipAndTell.Infrastructure.Catalog.CommandHandlers;
using SipAndTell.Infrastructure.Catalog.Repositories;
using SipAndTell.Infrastructure.Catalog.Services;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Catalog
{
    /// <summary>
    /// Moderation: administrators only; approval shows a tea to everyone, rejection keeps it with the author
    /// </summary>
    public class ModerationTests
    {
        #region Methods

        private static ConfigurationAdminPolicy Admins() => new(new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["Moderation:AdminIds"] = "100, 200" }).Build());

        /// <summary>
        /// A tea type without a name is rejected, otherwise the lists with this tea could not be sent
        /// </summary>
        [Fact]
        public void Create_UnknownType_Throws()
        {
            Assert.Throws<ArgumentOutOfRangeException>(() => new Tea("Новый", TeaType.Black | TeaType.White, 1, CatalogStatus.Pending));
        }

        /// <summary>
        /// A person who is not an administrator cannot decide
        /// </summary>
        [Fact]
        public async Task Handle_NotAdmin_Throws()
        {
            await using var context = TestContext.Create();
            var tea = new Tea("Новый", TeaType.Black, 1, CatalogStatus.Pending);
            context.Teas.Add(tea);
            await context.SaveChangesAsync();
            var handler = new ModerateTeaCommandHandler(new TeaRepository(context), Admins(), new FakeAiTeaInfoService(), new EveningRepository(context));

            await Assert.ThrowsAsync<AdminRequiredException>(() => handler.Handle(new ModerateTeaCommand(1, tea.Id, true), default));
            Assert.Equal(CatalogStatus.Pending, tea.Status);
        }

        /// <summary>
        /// Approval makes the tea public with a reference text, rejection hides it from others but not from the author
        /// </summary>
        [Fact]
        public async Task Handle_ApproveAndReject()
        {
            await using var context = TestContext.Create();
            var good = new Tea("Хороший", TeaType.Black, 1, CatalogStatus.Pending);
            var bad = new Tea("Плохой", TeaType.Black, 1, CatalogStatus.Pending);
            context.Teas.AddRange(good, bad);
            await context.SaveChangesAsync();
            var handler = new ModerateTeaCommandHandler(new TeaRepository(context), Admins(), new FakeAiTeaInfoService(), new EveningRepository(context));

            await handler.Handle(new ModerateTeaCommand(100, good.Id, true), default);
            await handler.Handle(new ModerateTeaCommand(200, bad.Id, false), default);

            var query = new CatalogQuery(context);
            var others = await query.SearchAsync(2, null, 50);
            Assert.Equal("Хороший", Assert.Single(others).Name);
            Assert.NotNull(others[0].About);
            Assert.Equal(2, (await query.SearchAsync(1, null, 50)).Count);
            Assert.Empty(await query.ListPendingAsync(50));
        }

        /// <summary>
        /// Approving a second tea with the same name moves its sessions to the confirmed one and removes the duplicate
        /// </summary>
        [Fact]
        public async Task Handle_ApproveDuplicate_Merges()
        {
            await using var context = TestContext.Create();
            var first = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            var second = new Tea("сенча", TeaType.Green, 2, CatalogStatus.Pending);
            context.Teas.AddRange(first, second);
            context.Evenings.Add(Samples.MakeEvening(2, second.Id));
            await context.SaveChangesAsync();

            await new ModerateTeaCommandHandler(new TeaRepository(context), Admins(), new FakeAiTeaInfoService(), new EveningRepository(context))
                .Handle(new ModerateTeaCommand(100, second.Id, true), default);

            Assert.Equal(first.Id, Assert.Single(context.Teas).Id);
            Assert.Equal(first.Id, Assert.Single(context.Evenings).TeaId);
        }

        #endregion Methods
    }
}
