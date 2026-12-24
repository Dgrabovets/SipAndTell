using MediatR;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Models.Enums;

namespace SipAndTell.Application.Evenings.Commands
{
    /// <summary>
    /// Command that adds a tea session. The tea is given by its identifier, or by the name and type of a new tea.
    /// </summary>
    /// <param name="OwnerId">Who drank (Telegram identifier)</param>
    /// <param name="TeaId">Identifier of a known tea or null</param>
    /// <param name="NewTeaName">Name of a new tea when TeaId is not set</param>
    /// <param name="NewTeaType">Type of a new tea when TeaId is not set</param>
    /// <param name="Score">Score from 1 to 10 or null</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods</param>
    /// <param name="Effects">Strength of the seven tea effects</param>
    /// <param name="Review">Review</param>
    /// <param name="DrankAt">When the tea was drunk</param>
    /// <param name="DraftId">Bot draft the session was made from: it is removed and its photo moves to the session</param>
    /// <param name="Id">Identifier chosen by the client. The same one again updates the session, so a repeated save makes no second one.</param>
    public record CreateEveningCommand(long OwnerId, Guid? TeaId, string? NewTeaName, TeaType? NewTeaType, int? Score, Place Place, Daytime Time, IReadOnlyList<double> Mood, IReadOnlyList<double> Effects, string Review, DateTimeOffset DrankAt, Guid? DraftId = null, Guid? Id = null) : IRequest<Guid>;
}
