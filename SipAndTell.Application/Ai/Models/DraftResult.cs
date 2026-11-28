using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Application.Ai.Models
{
    /// <summary>
    /// Tea session draft that the AI assembled from a photo, a video or a story. An empty field means the AI did not determine it.
    /// </summary>
    /// <param name="TeaName">Tea name</param>
    /// <param name="TeaType">Tea type</param>
    /// <param name="Score">Score from 1 to 10</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods, taken from the story text</param>
    /// <param name="Effects">Strength of the seven tea effects</param>
    /// <param name="Review">The person's own words from the transcription</param>
    public record DraftResult(string? TeaName, TeaType? TeaType, int? Score, Place? Place, Daytime? Time, IReadOnlyList<double>? Mood, IReadOnlyList<double>? Effects, string? Review);
}
