namespace SipAndTell.Application.Bot.Models
{
    /// <summary>
    /// What the bot needs from a Telegram update: where the message is and which files it carries
    /// </summary>
    /// <param name="ChatId">Chat identifier</param>
    /// <param name="UserId">Who sent the message</param>
    /// <param name="MessageId">Message identifier</param>
    /// <param name="PhotoFileId">Photo file or null</param>
    /// <param name="VoiceFileId">Voice file or null</param>
    /// <param name="VideoFileId">Video file or null</param>
    /// <param name="Text">Message text or null</param>
    public record BotUpdate(long ChatId, long UserId, int MessageId, string? PhotoFileId, string? VoiceFileId, string? VideoFileId, string? Text = null);
}
