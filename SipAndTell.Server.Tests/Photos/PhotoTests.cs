using Microsoft.Extensions.Logging.Abstractions;
using SipAndTell.Application.Bot.Models;
using SipAndTell.Application.Bot.Services;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Models.Enums;
using SipAndTell.Application.Photos.Commands;
using SipAndTell.Application.Photos.Models.Enums;
using SipAndTell.Infrastructure;
using SipAndTell.Infrastructure.Ai;
using SipAndTell.Infrastructure.Catalog.Repositories;
using SipAndTell.Infrastructure.Drafts.Repositories;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Infrastructure.Evenings.Services;
using SipAndTell.Infrastructure.Photos.CommandHandlers;
using SipAndTell.Infrastructure.Photos.Repositories;
using SipAndTell.Infrastructure.Photos.Services;
using SipAndTell.Server.Tests.Bot;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Photos
{
    /// <summary>
    /// Photos: from the bot to a tea session, replacing, removal and privacy
    /// </summary>
    public class PhotoTests
    {
        #region Methods

        /// <summary>
        /// The photo sent to the bot moves from the draft to the saved session, the draft disappears, deleting the session removes the photo
        /// </summary>
        [Fact]
        public async Task BotPhoto_FollowsTheDraftIntoTheSessionAndIsDeletedWithIt()
        {
            await using var context = TestContext.Create();
            var bot = new BotUpdateHandler(new FakeAiDraftService(), new FakeAccess(), new FakeAccess(), new FakeBot(), new DraftRepository(context), new PhotoRepository(context),
                TimeProvider.System, NullLogger<BotUpdateHandler>.Instance);
            await bot.HandleAsync(new BotUpdate(10, 5, 1, "photo-id", null, null));
            var draft = Assert.Single(context.Drafts);
            Assert.True(draft.HasPhoto);

            var create = new CreateEveningCommandHandler(new TeaRepository(context), new EveningRepository(context), new DraftRepository(context), new PhotoRepository(context));
            var id = await create.Handle(new CreateEveningCommand(5, null, "Сенча", TeaType.Green, null, Place.Home, Daytime.Day, Samples.Mood(), Samples.Effects(),
                string.Empty, DateTimeOffset.UtcNow, draft.Id), default);

            Assert.Empty(context.Drafts);
            Assert.Equal([PhotoKind.Package], Assert.Single(await new EveningQuery(context).ListAsync(5, 10)).Photos);
            Assert.Null(await new PhotoQuery(context).GetAsync(id, 6, PhotoKind.Package));

            await new DeleteEveningCommandHandler(new EveningRepository(context), new PhotoRepository(context)).Handle(new DeleteEveningCommand(5, id), default);
            Assert.Empty(context.Photos);
        }

        /// <summary>
        /// Only the owner puts photos, only JPEG files are accepted, a second upload replaces the first
        /// </summary>
        [Fact]
        public async Task SetPhoto_ChecksOwnerAndFormatAndReplaces()
        {
            await using var context = TestContext.Create();
            var evening = Samples.MakeEvening(1, Guid.NewGuid());
            context.Evenings.Add(evening);
            await context.SaveChangesAsync();
            var handler = new SetPhotoCommandHandler(new EveningRepository(context), new PhotoRepository(context));
            byte[] first = [0xFF, 0xD8, 0xFF, 0xE0, 1];
            byte[] second = [0xFF, 0xD8, 0xFF, 0xE0, 2];

            await Assert.ThrowsAsync<EveningNotFoundException>(() => handler.Handle(new SetPhotoCommand(2, evening.Id, PhotoKind.Scene, first), default));
            await Assert.ThrowsAsync<ArgumentException>(() => handler.Handle(new SetPhotoCommand(1, evening.Id, PhotoKind.Scene, [1, 2, 3, 4]), default));
            await handler.Handle(new SetPhotoCommand(1, evening.Id, PhotoKind.Scene, first), default);
            await handler.Handle(new SetPhotoCommand(1, evening.Id, PhotoKind.Scene, second), default);

            Assert.Equal(second, Assert.Single(context.Photos).Data);
            await handler.Handle(new SetPhotoCommand(1, evening.Id, PhotoKind.Scene, null), default);
            Assert.Empty(context.Photos);
        }

        #endregion Methods
    }
}
