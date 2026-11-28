using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Server.Models
{
    /// <summary>
    /// Request to edit a tea session
    /// </summary>
    /// <param name="Score">Score from 1 to 10 or null</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods</param>
    /// <param name="Effects">Strength of the seven effects</param>
    /// <param name="Review">Review</param>
    public record UpdateEveningRequest(int? Score, Place Place, Daytime Time, double[] Mood, double[] Effects, string? Review);
}
