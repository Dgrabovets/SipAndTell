namespace SipAndTell.Application.Evenings.Models.Dto
{
    /// <summary>
    /// How a friend rated the same tea. The friend's review text is not shared.
    /// </summary>
    /// <param name="UserId">Friend identifier</param>
    /// <param name="Name">Friend name</param>
    /// <param name="Score">Score or null</param>
    /// <param name="Effects">Strength of the seven tea effects</param>
    public record FriendRatingDto(long UserId, string Name, int? Score, double[] Effects);
}
