using MediatR;
using SipAndTell.Application.Auth.Services;
using SipAndTell.Application.Bot.Services;
using Microsoft.EntityFrameworkCore;
using SipAndTell.Infrastructure;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Server.Auth;

namespace SipAndTell.Server
{
    /// <summary>
    /// Service setup: controllers, infrastructure, Telegram check, serving the client
    /// </summary>
    public class Startup
    {
        #region Constants

        /// <summary>
        /// How long the Mini App launch data counts as fresh
        /// </summary>
        private static readonly TimeSpan InitDataMaxAge = TimeSpan.FromHours(24);

        #endregion Constants

        #region Fields

        /// <summary>
        /// Application settings
        /// </summary>
        private readonly IConfiguration _configuration;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the setup
        /// </summary>
        /// <param name="configuration">Application settings</param>
        public Startup(IConfiguration configuration)
        {
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
        }

        #endregion Constructor

        #region Methods

        /// <summary>
        /// Registers the services
        /// </summary>
        /// <param name="services">Service container</param>
        public void ConfigureServices(IServiceCollection services)
        {
            services.AddControllers().AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter(allowIntegerValues: false)));
            services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(CreateEveningCommandHandler).Assembly));
            services.AddInfrastructure(_configuration);
            services.AddSingleton(TimeProvider.System);
            services.AddSingleton<ITelegramAuth>(sp => new TelegramInitDataValidator(
                _configuration["Telegram:BotToken"] ?? throw new InvalidOperationException("Bot token Telegram:BotToken is not set (environment variable Telegram__BotToken)"),
                InitDataMaxAge,
                sp.GetRequiredService<TimeProvider>()));
            services.AddScoped<BotUpdateHandler>();
        }

        /// <summary>
        /// Configures the request pipeline: the client from wwwroot, the Telegram check for /api, controllers
        /// </summary>
        /// <param name="app">Application</param>
        public void Configure(WebApplication app)
        {
            // Local runs and the container apply migrations on start when asked to.
            if (_configuration.GetValue<bool>("Database:MigrateOnStartup"))
            {
                using var scope = app.Services.CreateScope();
                scope.ServiceProvider.GetRequiredService<SipAndTellContext>().Database.Migrate();
            }

            app.UseDefaultFiles();
            // The page names the asset files of its build, so a phone must ask whether the page changed.
            var files = new StaticFileOptions
            {
                OnPrepareResponse = response =>
                {
                    if (response.File.Name == "index.html")
                    {
                        response.Context.Response.Headers.CacheControl = "no-cache";
                    }
                }
            };
            app.UseStaticFiles(files);
            app.UseMiddleware<TelegramAuthMiddleware>();
            app.MapControllers();
            app.MapFallbackToFile("index.html", files);
        }

        #endregion Methods
    }
}
