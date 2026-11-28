using Microsoft.EntityFrameworkCore;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Evenings
{
    /// <summary>
    /// Deleting a tea session: own one is removed, a foreign one looks missing and stays
    /// </summary>
    public class DeleteEveningCommandHandlerTests
    {
        #region Methods

        /// <summary>
        /// The owner deletes their own tea session
        /// </summary>
        [Fact]
        public async Task Handle_Owner_DeletesEvening()
        {
            await using var context = TestContext.Create();
            var tea = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            var evening = Samples.MakeEvening(1, tea.Id);
            context.AddRange(tea, evening);
            await context.SaveChangesAsync();

            await new DeleteEveningCommandHandler(new EveningRepository(context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(context)).Handle(new DeleteEveningCommand(1, evening.Id), default);

            Assert.Empty(context.Evenings);
        }

        /// <summary>
        /// A foreign tea session cannot be deleted and stays
        /// </summary>
        [Fact]
        public async Task Handle_ForeignEvening_ThrowsAndKeepsRow()
        {
            await using var context = TestContext.Create();
            var tea = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            var evening = Samples.MakeEvening(1, tea.Id);
            context.AddRange(tea, evening);
            await context.SaveChangesAsync();

            await Assert.ThrowsAsync<EveningNotFoundException>(() => new DeleteEveningCommandHandler(new EveningRepository(context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(context)).Handle(new DeleteEveningCommand(2, evening.Id), default));

            Assert.Single(await context.Evenings.ToListAsync());
        }

        #endregion Methods
    }
}
