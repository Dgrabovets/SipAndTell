using SipAndTell.Application.Evenings.Models.Entities;
using SipAndTell.Application.Evenings.Models.Enums;
using SipAndTell.Server.Tests.Support;

namespace SipAndTell.Server.Tests.Evenings
{
    /// <summary>
    /// Tea session rules: score, mood and effect axes, review length
    /// </summary>
    public class EveningTests
    {
        #region Methods

        private static Evening Make(int? score = 8, double[]? mood = null, double[]? effects = null, string review = "ок")
        {
            return new Evening(1, Guid.NewGuid(), score, Place.Home, Daytime.Day, mood ?? Samples.Mood(), effects ?? Samples.Effects(), review, DateTimeOffset.UtcNow);
        }

        /// <summary>
        /// Scores from 1 to 10 and an empty score are allowed
        /// </summary>
        [Theory]
        [InlineData(1)]
        [InlineData(10)]
        [InlineData(null)]
        public void Create_ValidScore_Works(int? score)
        {
            Assert.Equal(score, Make(score).Score);
        }

        /// <summary>
        /// A score out of range is rejected
        /// </summary>
        [Theory]
        [InlineData(0)]
        [InlineData(11)]
        [InlineData(-3)]
        public void Create_ScoreOutOfRange_Throws(int score)
        {
            Assert.Throws<ArgumentOutOfRangeException>(() => Make(score));
        }

        /// <summary>
        /// A wrong number of mood axes is rejected
        /// </summary>
        [Fact]
        public void Create_WrongMoodLength_Throws()
        {
            Assert.Throws<ArgumentException>(() => Make(mood: new double[7]));
        }

        /// <summary>
        /// An effect value above one is rejected
        /// </summary>
        [Fact]
        public void Create_EffectAboveOne_Throws()
        {
            var effects = Samples.Effects();
            effects[3] = 1.5;

            Assert.Throws<ArgumentOutOfRangeException>(() => Make(effects: effects));
        }

        /// <summary>
        /// A place or a time of day without a name is rejected, on creation and on an edit
        /// </summary>
        [Theory]
        [InlineData((Place)99, Daytime.Day)]
        [InlineData(Place.Home, (Daytime)3)]
        public void Update_UnknownPlaceOrTime_Throws(Place place, Daytime time)
        {
            var evening = Make();

            Assert.Throws<ArgumentOutOfRangeException>(() => evening.Update(8, place, time, Samples.Mood(), Samples.Effects(), "ок"));
            Assert.Equal((Place.Home, Daytime.Day), (evening.Place, evening.Time));
        }

        /// <summary>
        /// A review that is too long is rejected
        /// </summary>
        [Fact]
        public void Create_TooLongReview_Throws()
        {
            Assert.Throws<ArgumentException>(() => Make(review: new string('я', Evening.MaxReviewLength + 1)));
        }

        #endregion Methods
    }
}
