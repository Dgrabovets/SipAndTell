using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using SipAndTell.Application.Bot.Services;
using SipAndTell.Infrastructure.Ai;
using SipAndTell.Infrastructure.Drafts.Repositories;
using SipAndTell.Server.Controllers;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Bot
{
    /// <summary>
    /// Webhook: which chats the bot works in, and what happens when Telegram calls fail
    /// </summary>
    public class BotWebhookTests
    {
        #region Methods

        /// <summary>
        /// A photo is processed and removed in a private chat only
        /// </summary>
        [Theory]
        [InlineData("private", 1)]
        [InlineData("group", 0)]
        [InlineData("supergroup", 0)]
        public async Task Update_WorksOnlyInPrivateChats(string chatType, int expected)
        {
            await using var context = TestContext.Create();
            var bot = new FakeBot();

            var answer = await Post(context, bot, chatType);

            Assert.IsType<OkResult>(answer);
            Assert.Equal((expected, expected), (bot.Deleted.Count, context.Drafts.Count()));
        }

        /// <summary>
        /// A failed reply keeps one draft, removes the message and still answers Telegram with success
        /// </summary>
        [Fact]
        public async Task Update_ReplyFails_AnswersOkAndKeepsTheDraft()
        {
            await using var context = TestContext.Create();
            var bot = new FakeBot { FailSend = true };

            var answer = await Post(context, bot, "private");

            Assert.IsType<OkResult>(answer);
            Assert.Equal((1, 1), (bot.Deleted.Count, context.Drafts.Count()));
        }

        /// <summary>
        /// Sends a photo message to the controller with the right secret
        /// </summary>
        private static Task<IActionResult> Post(SipAndTell.Infrastructure.SipAndTellContext context, FakeBot bot, string chatType)
        {
            var handler = new BotUpdateHandler(new FakeAiDraftService(), new FakeAccess(), new FakeAccess(), bot, new DraftRepository(context), new SipAndTell.Infrastructure.Photos.Repositories.PhotoRepository(context), TimeProvider.System, NullLogger<BotUpdateHandler>.Instance);
            var configuration = new ConfigurationBuilder().AddInMemoryCollection([new("Telegram:WebhookSecret", "test-secret")]).Build();
            var http = new DefaultHttpContext();
            http.Request.Headers["X-Telegram-Bot-Api-Secret-Token"] = "test-secret";
            var controller = new BotController(handler, configuration) { ControllerContext = new ControllerContext { HttpContext = http } };
            var update = JsonSerializer.Deserialize<JsonElement>(
                """{"message":{"chat":{"id":10,"type":"TYPE"},"message_id":7,"from":{"id":5},"photo":[{"file_id":"photo"}]}}""".Replace("TYPE", chatType));

            return controller.Update(update);
        }

        #endregion Methods
    }
}
