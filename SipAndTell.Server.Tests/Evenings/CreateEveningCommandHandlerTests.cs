using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Models.Enums;
using SipAndTell.Infrastructure.Catalog.Repositories;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Server.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace SipAndTell.Server.Tests.Evenings
{
    /// <summary>
    /// Adding a tea session: a new tea waits for a check, a known one is reused, a foreign unchecked one is unavailable
    /// </summary>
    public class CreateEveningCommandHandlerTests
    {
        #region Methods

        private static CreateEveningCommand Command(long owner, Guid? teaId = null, string? name = null, TeaType? type = null)
        {
            return new CreateEveningCommand(owner, teaId, name, type, 9, Place.Home, Daytime.Evening, Samples.Mood(), Samples.Effects(), "Вкусно", DateTimeOffset.UtcNow);
        }

        private static CreateEveningCommandHandler Handler(SipAndTell.Infrastructure.SipAndTellContext context)
        {
            return new CreateEveningCommandHandler(new TeaRepository(context), new EveningRepository(context),
                new SipAndTell.Infrastructure.Drafts.Repositories.DraftRepository(context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(context));
        }

        /// <summary>
        /// A new tea is created as pending and belongs to its author, the session is saved
        /// </summary>
        [Fact]
        public async Task Handle_NewTea_CreatesPendingTeaAndEvening()
        {
            await using var context = TestContext.Create();

            await Handler(context).Handle(Command(1, name: "Лао Бань Чжан", type: TeaType.Puer), default);

            var tea = await context.Teas.SingleAsync();
            Assert.Equal(CatalogStatus.Pending, tea.Status);
            Assert.Equal(1, tea.OwnerId);
            Assert.Single(context.Evenings);
        }

        /// <summary>
        /// A confirmed tea with the same name is not duplicated
        /// </summary>
        [Fact]
        public async Task Handle_KnownNameInDifferentCase_ReusesConfirmedTea()
        {
            await using var context = TestContext.Create();
            context.Teas.Add(new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed));
            await context.SaveChangesAsync();

            await Handler(context).Handle(Command(1, name: "  сенча ", type: TeaType.Green), default);

            Assert.Single(context.Teas);
        }

        /// <summary>
        /// A foreign pending tea cannot be taken by identifier
        /// </summary>
        [Fact]
        public async Task Handle_ForeignPendingTea_Throws()
        {
            await using var context = TestContext.Create();
            var foreign = new Tea("Чужой", TeaType.Black, 2, CatalogStatus.Pending);
            context.Teas.Add(foreign);
            await context.SaveChangesAsync();

            await Assert.ThrowsAsync<TeaNotFoundException>(() => Handler(context).Handle(Command(1, teaId: foreign.Id), default));
        }

        /// <summary>
        /// A repeated save with the same identifier keeps one session and takes the newer text and tea
        /// </summary>
        [Fact]
        public async Task Handle_SameIdentifierAgain_UpdatesTheSession()
        {
            await using var context = TestContext.Create();
            var first = Command(1, name: "Сенча", type: TeaType.Green) with { Id = Guid.NewGuid() };
            await Handler(context).Handle(first, default);

            var id = await Handler(context).Handle(first with { NewTeaName = "Гёкуро", Review = "Дописал" }, default);

            var evening = await context.Evenings.SingleAsync();
            Assert.Equal((first.Id, "Дописал"), (id, evening.Review));
            Assert.Equal("Гёкуро", (await context.Teas.SingleAsync(t => t.Id == evening.TeaId)).Name);
        }

        /// <summary>
        /// A command without a tea is rejected
        /// </summary>
        [Fact]
        public async Task Handle_NoTea_Throws()
        {
            await using var context = TestContext.Create();

            await Assert.ThrowsAsync<ArgumentException>(() => Handler(context).Handle(Command(1), default));
        }

        #endregion Methods
    }
}
