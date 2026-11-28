using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Drafts.Commands;
using SipAndTell.Application.Drafts.Exceptions;
using SipAndTell.Application.Drafts.Models.Entities;
using SipAndTell.Infrastructure.Drafts.CommandHandlers;
using SipAndTell.Infrastructure.Drafts.Repositories;
using SipAndTell.Infrastructure.Drafts.Services;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Drafts
{
    /// <summary>
    /// Drafts are private: only the owner reads and removes them
    /// </summary>
    public class DraftTests
    {
        #region Methods

        /// <summary>
        /// Another person neither sees nor removes a draft
        /// </summary>
        [Fact]
        public async Task Draft_IsPrivate()
        {
            await using var context = TestContext.Create();
            var draft = new Draft(1, new DraftResult("Сенча", null, null, null, null, null, null, null), DateTimeOffset.UtcNow);
            context.Drafts.Add(draft);
            await context.SaveChangesAsync();
            var handler = new DeleteDraftCommandHandler(new DraftRepository(context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(context));

            Assert.Empty(await new DraftQuery(context).ListAsync(2));
            await Assert.ThrowsAsync<DraftNotFoundException>(() => handler.Handle(new DeleteDraftCommand(2, draft.Id), default));
            Assert.Single(await new DraftQuery(context).ListAsync(1));

            await handler.Handle(new DeleteDraftCommand(1, draft.Id), default);
            Assert.Empty(context.Drafts);
        }

        #endregion Methods
    }
}
