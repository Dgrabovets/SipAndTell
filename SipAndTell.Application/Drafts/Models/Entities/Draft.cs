using SipAndTell.Application.Ai.Models;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Application.Drafts.Models.Entities
{
    /// <summary>
    /// A draft the bot made from a sent file, waiting for the person to check it in the app
    /// </summary>
    public class Draft : IAggregateRoot
    {
        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected Draft()
        {
        }

        /// <summary>
        /// Creates a draft from the AI result
        /// </summary>
        /// <param name="ownerId">Whose draft</param>
        /// <param name="result">AI result</param>
        /// <param name="createdAt">When the draft was made</param>
        /// <param name="hasPhoto">Whether the sent photo is kept with the draft</param>
        public Draft(long ownerId, DraftResult result, DateTimeOffset createdAt, bool hasPhoto = false)
        {
            ArgumentNullException.ThrowIfNull(result);
            Id = Guid.NewGuid();
            OwnerId = ownerId;
            TeaName = result.TeaName;
            TeaType = result.TeaType;
            Score = result.Score;
            Place = result.Place;
            Time = result.Time;
            Mood = result.Mood?.ToArray();
            Effects = result.Effects?.ToArray();
            Review = result.Review;
            CreatedAt = createdAt;
            HasPhoto = hasPhoto;
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Identifier
        /// </summary>
        public Guid Id { get; private set; }

        /// <summary>
        /// Whose draft
        /// </summary>
        public long OwnerId { get; private set; }

        /// <summary>
        /// Tea name
        /// </summary>
        public string? TeaName { get; private set; }

        /// <summary>
        /// Tea type
        /// </summary>
        public TeaType? TeaType { get; private set; }

        /// <summary>
        /// Score
        /// </summary>
        public int? Score { get; private set; }

        /// <summary>
        /// Where the tea was drunk
        /// </summary>
        public Place? Place { get; private set; }

        /// <summary>
        /// Time of day
        /// </summary>
        public Daytime? Time { get; private set; }

        /// <summary>
        /// Strength of the eight moods
        /// </summary>
        public double[]? Mood { get; private set; }

        /// <summary>
        /// Strength of the seven effects
        /// </summary>
        public double[]? Effects { get; private set; }

        /// <summary>
        /// The person's words
        /// </summary>
        public string? Review { get; private set; }

        /// <summary>
        /// When the draft was made
        /// </summary>
        public DateTimeOffset CreatedAt { get; private set; }

        /// <summary>
        /// Whether the sent photo is kept with the draft
        /// </summary>
        public bool HasPhoto { get; private set; }

        #endregion Properties
    }
}
