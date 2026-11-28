namespace SipAndTell.Application.Evenings.Exceptions
{
    /// <summary>
    /// The tea session was not found or belongs to another person
    /// </summary>
    public class EveningNotFoundException : Exception
    {
        #region Constructor

        /// <summary>
        /// Creates the exception
        /// </summary>
        public EveningNotFoundException() : base("Tea session not found")
        {
        }

        #endregion Constructor
    }
}
