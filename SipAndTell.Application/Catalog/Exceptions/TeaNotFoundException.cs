namespace SipAndTell.Application.Catalog.Exceptions
{
    /// <summary>
    /// The tea was not found or is not available to the user
    /// </summary>
    public class TeaNotFoundException : Exception
    {
        #region Constructor

        /// <summary>
        /// Creates the exception
        /// </summary>
        public TeaNotFoundException() : base("Tea not found")
        {
        }

        #endregion Constructor
    }
}
