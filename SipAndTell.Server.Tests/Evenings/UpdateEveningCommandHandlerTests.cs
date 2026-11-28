using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Models.Enums;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Evenings
{
    /// <summary>
    /// Editing a tea session: own one changes, a foreign one cannot be touched, invalid values change nothing
    /// </summary>
    public class UpdateEveningCommandHandlerTests
    {
        #region Methods

        private static UpdateEveningCommand Command(long owner, Guid id, int? score) => new(owner, id, score, Place.Work, Daytime.Day, Samples.Mood(), Samples.Effects(), "Новый отзыв");

        /// <summary>
        /// Only the owner can edit, and a bad score leaves the session as it was
        /// </summary>
        [Fact]
        public async Task Handle_ChecksOwnerAndValues()
        {
            await using var context = TestContext.Create();
            var tea = new Tea("Сенча", TeaType.Green, null, CatalogStatus.Confirmed);
            var evening = Samples.MakeEvening(1, tea.Id, score: 5);
            context.AddRange(tea, evening);
            await context.SaveChangesAsync();
            var handler = new UpdateEveningCommandHandler(new EveningRepository(context));

            await Assert.ThrowsAsync<EveningNotFoundException>(() => handler.Handle(Command(2, evening.Id, 10), default));
            await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => handler.Handle(Command(1, evening.Id, 11), default));
            Assert.Equal((5, "Хороший чай"), (evening.Score, evening.Review));

            await handler.Handle(Command(1, evening.Id, 10), default);
            Assert.Equal((10, "Новый отзыв", Place.Work), (evening.Score, evening.Review, evening.Place));
        }

        #endregion Methods
    }
}
