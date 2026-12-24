using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Application.Evenings.Models.Entities
{
    /// <summary>
    /// A user's tea session
    /// </summary>
    public class Evening : IAggregateRoot
    {
        #region Constants

        /// <summary>
        /// Number of mood axes
        /// </summary>
        public const int MoodAxes = 8;

        /// <summary>
        /// Number of tea effect axes
        /// </summary>
        public const int EffectAxes = 7;

        /// <summary>
        /// Longest review
        /// </summary>
        public const int MaxReviewLength = 4000;

        #endregion Constants

        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected Evening()
        {
            Mood = [];
            Effects = [];
            Review = string.Empty;
        }

        /// <summary>
        /// Creates a tea session
        /// </summary>
        /// <param name="ownerId">Who drank (Telegram identifier)</param>
        /// <param name="teaId">Which tea</param>
        /// <param name="score">Score from 1 to 10, or null when not rated</param>
        /// <param name="place">Where the tea was drunk</param>
        /// <param name="time">Time of day</param>
        /// <param name="mood">Strength of the eight moods, each from 0 to 1</param>
        /// <param name="effects">Strength of the seven tea effects, each from 0 to 1</param>
        /// <param name="review">Own review</param>
        /// <param name="drankAt">When the tea was drunk</param>
        /// <param name="id">Identifier, a new one by default</param>
        public Evening(long ownerId, Guid teaId, int? score, Place place, Daytime time, IReadOnlyList<double> mood, IReadOnlyList<double> effects, string review, DateTimeOffset drankAt, Guid? id = null)
        {
            Id = id ?? Guid.NewGuid();
            OwnerId = ownerId;
            TeaId = teaId;
            // PostgreSQL accepts only UTC for this column type.
            DrankAt = drankAt.ToUniversalTime();
            Mood = [];
            Effects = [];
            Review = string.Empty;
            Update(score, place, time, mood, effects, review);
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Identifier
        /// </summary>
        public Guid Id { get; private set; }

        /// <summary>
        /// Who drank (Telegram identifier)
        /// </summary>
        public long OwnerId { get; private set; }

        /// <summary>
        /// Which tea
        /// </summary>
        public Guid TeaId { get; private set; }

        /// <summary>
        /// Score from 1 to 10 or null
        /// </summary>
        public int? Score { get; private set; }

        /// <summary>
        /// Where the tea was drunk
        /// </summary>
        public Place Place { get; private set; }

        /// <summary>
        /// Time of day
        /// </summary>
        public Daytime Time { get; private set; }

        /// <summary>
        /// Strength of the eight moods
        /// </summary>
        public double[] Mood { get; private set; }

        /// <summary>
        /// Strength of the seven tea effects
        /// </summary>
        public double[] Effects { get; private set; }

        /// <summary>
        /// Own review
        /// </summary>
        public string Review { get; private set; }

        /// <summary>
        /// When the tea was drunk
        /// </summary>
        public DateTimeOffset DrankAt { get; private set; }

        #endregion Properties

        #region Methods

        /// <summary>
        /// Changes what the person wrote about the session. Nothing changes when a value is invalid.
        /// </summary>
        /// <param name="score">Score from 1 to 10, or null when not rated</param>
        /// <param name="place">Where the tea was drunk</param>
        /// <param name="time">Time of day</param>
        /// <param name="mood">Strength of the eight moods, each from 0 to 1</param>
        /// <param name="effects">Strength of the seven tea effects, each from 0 to 1</param>
        /// <param name="review">Own review</param>
        public void Update(int? score, Place place, Daytime time, IReadOnlyList<double> mood, IReadOnlyList<double> effects, string review)
        {
            if (score is < 1 or > 10)
            {
                throw new ArgumentOutOfRangeException(nameof(score), "Score must be from 1 to 10");
            }

            if (!Enum.IsDefined(place))
            {
                throw new ArgumentOutOfRangeException(nameof(place), "Unknown place");
            }

            if (!Enum.IsDefined(time))
            {
                throw new ArgumentOutOfRangeException(nameof(time), "Unknown time of day");
            }

            var checkedMood = CheckAxes(mood, MoodAxes, nameof(mood));
            var checkedEffects = CheckAxes(effects, EffectAxes, nameof(effects));
            var text = (review ?? string.Empty).Trim();
            if (text.Length > MaxReviewLength)
            {
                throw new ArgumentException("Review is too long", nameof(review));
            }

            Score = score;
            Place = place;
            Time = time;
            Mood = checkedMood;
            Effects = checkedEffects;
            Review = text;
        }

        /// <summary>
        /// Moves the session onto another catalog tea, used when two teas turn out to be one
        /// </summary>
        /// <param name="teaId">The tea that stays</param>
        public void MoveTo(Guid teaId)
        {
            TeaId = teaId;
        }

        /// <summary>
        /// Checks the number of axes and the range of values
        /// </summary>
        private static double[] CheckAxes(IReadOnlyList<double> values, int expected, string name)
        {
            if (values is null || values.Count != expected)
            {
                throw new ArgumentException($"Expected values: {expected}", name);
            }

            if (values.Any(v => double.IsNaN(v) || v < 0 || v > 1))
            {
                throw new ArgumentOutOfRangeException(name, "Every value must be from 0 to 1");
            }

            return [.. values];
        }

        #endregion Methods
    }
}
