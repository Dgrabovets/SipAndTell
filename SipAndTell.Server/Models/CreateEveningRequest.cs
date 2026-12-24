using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Server.Models
{
    /// <summary>
    /// Request to add a tea session. The tea is given by identifier, or by the name and type of a new one.
    /// </summary>
    /// <param name="TeaId">Identifier of a known tea or null</param>
    /// <param name="NewTeaName">Name of a new tea</param>
    /// <param name="NewTeaType">Type of a new tea</param>
    /// <param name="Score">Score from 1 to 10 or null</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods</param>
    /// <param name="Effects">Strength of the seven tea effects</param>
    /// <param name="Review">Review</param>
    /// <param name="DrankAt">When the tea was drunk, now by default</param>
    /// <param name="DraftId">Bot draft the session was made from</param>
    /// <param name="Id">Identifier chosen by the client. The same one again updates the session, so a repeated save makes no second one.</param>
    public record CreateEveningRequest(Guid? TeaId, string? NewTeaName, TeaType? NewTeaType, int? Score, Place Place, Daytime Time, double[] Mood, double[] Effects, string? Review, DateTimeOffset? DrankAt, Guid? DraftId, Guid? Id);
}
