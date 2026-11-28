using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Evenings.Models.Enums;
using SipAndTell.Application.Photos.Models.Enums;

namespace SipAndTell.Application.Evenings.Models.Dto
{
    /// <summary>
    /// Tea session for the diary screen
    /// </summary>
    /// <param name="Id">Identifier</param>
    /// <param name="TeaId">Tea identifier</param>
    /// <param name="TeaName">Tea name</param>
    /// <param name="TeaType">Tea type</param>
    /// <param name="About">Reference text about the tea or null</param>
    /// <param name="Score">Score or null</param>
    /// <param name="Place">Where the tea was drunk</param>
    /// <param name="Time">Time of day</param>
    /// <param name="Mood">Strength of the eight moods</param>
    /// <param name="Effects">Strength of the seven effects</param>
    /// <param name="Review">Review</param>
    /// <param name="DrankAt">When the tea was drunk</param>
    /// <param name="Friends">Latest ratings of the same tea by friends</param>
    /// <param name="Photos">Which photos the session has</param>
    public record EveningDto(Guid Id, Guid TeaId, string TeaName, TeaType TeaType, TeaAbout? About, int? Score, Place Place, Daytime Time, double[] Mood, double[] Effects, string Review, DateTimeOffset DrankAt, IReadOnlyList<FriendRatingDto> Friends, IReadOnlyList<PhotoKind> Photos);
}
