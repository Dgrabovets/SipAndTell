using MediatR;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Application.Evenings.Commands
{
    /// <summary>
    /// Command that edits the user's own tea session
    /// </summary>
    /// <param name="OwnerId">Who edits</param>
    /// <param name="EveningId">Tea session identifier</param>
    /// <param name="Score">Score from 1 to 10 or null</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods</param>
    /// <param name="Effects">Strength of the seven effects</param>
    /// <param name="Review">Review</param>
    public record UpdateEveningCommand(long OwnerId, Guid EveningId, int? Score, Place Place, Daytime Time, IReadOnlyList<double> Mood, IReadOnlyList<double> Effects, string Review) : IRequest;
}
