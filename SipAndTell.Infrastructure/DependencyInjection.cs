using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SipAndTell.Application.Photos.Repositories;
using SipAndTell.Application.Photos.Services;
using SipAndTell.Infrastructure.Photos.Repositories;
using SipAndTell.Infrastructure.Photos.Services;
using SipAndTell.Application.Accounts.Repositories;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Bot.Services;
using SipAndTell.Application.Catalog.Repositories;
using SipAndTell.Application.Catalog.Services;
using SipAndTell.Application.Drafts.Repositories;
using SipAndTell.Application.Drafts.Services;
using SipAndTell.Application.Evenings.Repositories;
using SipAndTell.Application.Evenings.Services;
using SipAndTell.Infrastructure.Accounts.Repositories;
using SipAndTell.Infrastructure.Accounts.Services;
using SipAndTell.Infrastructure.Ai;
using SipAndTell.Infrastructure.Bot;
using SipAndTell.Infrastructure.Catalog.Repositories;
using SipAndTell.Infrastructure.Catalog.Services;
using SipAndTell.Infrastructure.Drafts.Repositories;
using SipAndTell.Infrastructure.Drafts.Services;
using SipAndTell.Infrastructure.Evenings.Repositories;
using SipAndTell.Infrastructure.Evenings.Services;

namespace SipAndTell.Infrastructure
{
    /// <summary>
    /// Registers the infrastructure in the service container
    /// </summary>
    public static class DependencyInjection
    {
        #region Methods

        /// <summary>
        /// Adds the database, repositories, queries, the fake AI and the bot client. The connection string and the token come from the environment.
        /// </summary>
        /// <param name="services">Service container</param>
        /// <param name="configuration">Settings: ConnectionStrings:Default and Telegram:BotToken</param>
        /// <returns>The same container</returns>
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddDbContext<SipAndTellContext>(options => options.UseNpgsql(
                configuration.GetConnectionString("Default") ?? throw new InvalidOperationException("Connection string ConnectionStrings:Default is not set (environment variable ConnectionStrings__Default)")));
            services.AddScoped<ITeaRepository, TeaRepository>();
            services.AddScoped<IEveningRepository, EveningRepository>();
            services.AddScoped<ICatalogQuery, CatalogQuery>();
            services.AddScoped<IEveningQuery, EveningQuery>();
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IFriendshipRepository, FriendshipRepository>();
            services.AddScoped<IFriendQuery, FriendQuery>();
            services.AddScoped<IDraftRepository, DraftRepository>();
            services.AddScoped<IDraftQuery, DraftQuery>();
            services.AddScoped<IPhotoRepository, PhotoRepository>();
            services.AddScoped<IPhotoQuery, PhotoQuery>();
            services.AddSingleton<IAdminPolicy, ConfigurationAdminPolicy>();
            services.AddScoped<IAccessPolicy, InviteAccessPolicy>();
            services.AddScoped<IAiDraftService, FakeAiDraftService>();
            services.AddScoped<IAiTeaInfoService, FakeAiTeaInfoService>();
            services.AddHttpClient<IBotMessenger, TelegramBotMessenger>((http, _) => new TelegramBotMessenger(
                http,
                configuration["Telegram:BotToken"] ?? throw new InvalidOperationException("Bot token Telegram:BotToken is not set (environment variable Telegram__BotToken)"),
                configuration["Telegram:AppUrl"]));
            return services;
        }

        #endregion Methods
    }
}
