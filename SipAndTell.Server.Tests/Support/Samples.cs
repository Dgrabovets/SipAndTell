using SipAndTell.Application.Evenings.Models.Entities;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Server.Tests.Support
{
    /// <summary>
    /// Ready values for tests
    /// </summary>
    internal static class Samples
    {
        #region Methods

        /// <summary>
        /// Eight moods of one strength
        /// </summary>
        public static double[] Mood(double value = 0.5) => Enumerable.Repeat(value, Evening.MoodAxes).ToArray();

        /// <summary>
        /// Seven effects of one strength
        /// </summary>
        public static double[] Effects(double value = 0.5) => Enumerable.Repeat(value, Evening.EffectAxes).ToArray();

        /// <summary>
        /// A tea session with sensible values
        /// </summary>
        public static Evening MakeEvening(long ownerId, Guid teaId, DateTimeOffset? drankAt = null, int? score = 8)
        {
            return new Evening(ownerId, teaId, score, Place.Home, Daytime.Evening, Mood(), Effects(), "Хороший чай", drankAt ?? DateTimeOffset.UtcNow);
        }

        #endregion Methods
    }
}
