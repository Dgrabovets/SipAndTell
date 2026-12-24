using System.Threading.RateLimiting;
using MediatR;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Auth.Services;
using SipAndTell.Application.Bot.Services;
using Microsoft.EntityFrameworkCore;
using SipAndTell.Infrastructure;
using SipAndTell.Infrastructure.Evenings.CommandHandlers;
using SipAndTell.Server.Auth;
using SipAndTell.Server.Limits;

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

        /// <summary>
        /// Requests one person may send in a minute. Every change in the diary is followed by about six reads.
        /// </summary>
        private const int API_REQUESTS_PER_MINUTE = 240;

        /// <summary>
        /// Parts of the minute, the permits return part by part
        /// </summary>
        private const int API_WINDOW_SEGMENTS = 6;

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
            services.AddSingleton<IAiQuota, AiQuota>();
            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                // By person and not by address: behind the reverse proxy everyone has the same address.
                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, long>(context => context.Request.Path.StartsWithSegments("/api")
                    ? RateLimitPartition.GetSlidingWindowLimiter(context.GetTelegramUser().Id, _ => new SlidingWindowRateLimiterOptions
                    {
                        PermitLimit = API_REQUESTS_PER_MINUTE,
                        Window = TimeSpan.FromMinutes(1),
                        SegmentsPerWindow = API_WINDOW_SEGMENTS
                    })
                    : RateLimitPartition.GetNoLimiter(0L));
            });
        }

        /// <summary>
        /// Configures the request pipeline: the client from wwwroot, the Telegram check, the limits and the invite check for /api, controllers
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
            app.UseRateLimiter();
            app.UseMiddleware<InviteOnlyMiddleware>();
            app.MapControllers();
            app.MapFallbackToFile("index.html", files);
        }

        #endregion Methods
    }
}
