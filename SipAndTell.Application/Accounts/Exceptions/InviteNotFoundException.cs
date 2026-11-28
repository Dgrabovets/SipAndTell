namespace SipAndTell.Application.Accounts.Exceptions
{
    /// <summary>
    /// The invite code does not exist or points to the user themselves
    /// </summary>
    public class InviteNotFoundException : Exception
    {
        #region Constructor

        /// <summary>
        /// Creates the exception
        /// </summary>
        public InviteNotFoundException() : base("Invite not found")
        {
        }

        #endregion Constructor
    }
}
