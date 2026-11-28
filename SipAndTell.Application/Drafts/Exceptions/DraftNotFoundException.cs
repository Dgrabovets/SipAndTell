namespace SipAndTell.Application.Drafts.Exceptions
{
    /// <summary>
    /// The draft was not found or belongs to another person
    /// </summary>
    public class DraftNotFoundException : Exception
    {
        #region Constructor

        /// <summary>
        /// Creates the exception
        /// </summary>
        public DraftNotFoundException() : base("Draft not found")
        {
        }

        #endregion Constructor
    }
}
