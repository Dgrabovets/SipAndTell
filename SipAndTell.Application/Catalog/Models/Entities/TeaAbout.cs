namespace SipAndTell.Application.Catalog.Models.Entities
{
    /// <summary>
    /// Reference text about a tea, written by the AI
    /// </summary>
    /// <param name="Origin">Where the tea comes from</param>
    /// <param name="Brew">How to brew it</param>
    /// <param name="Notes">Taste notes</param>
    /// <param name="Text">Short description</param>
    /// <param name="Effect">How it feels, without medical claims</param>
    /// <param name="Caffeine">Caffeine level in words</param>
    public record TeaAbout(string Origin, string Brew, string[] Notes, string Text, string Effect, string Caffeine);
}
