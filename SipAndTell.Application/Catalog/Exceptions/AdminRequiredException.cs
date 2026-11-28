namespace SipAndTell.Application.Catalog.Exceptions
{
    /// <summary>
    /// The action is for administrators only
    /// </summary>
    public class AdminRequiredException : Exception
    {
        #region Constructor

        /// <summary>
        /// Creates the exception
        /// </summary>
        public AdminRequiredException() : base("Administrator rights required")
        {
        }

        #endregion Constructor
    }
}
