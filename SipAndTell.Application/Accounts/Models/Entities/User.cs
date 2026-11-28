using System.Security.Cryptography;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Accounts.Models.Entities
{
    /// <summary>
    /// A person who opened the app
    /// </summary>
    public class User : IAggregateRoot
    {
        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected User()
        {
            FirstName = string.Empty;
            InviteCode = string.Empty;
        }

        /// <summary>
        /// Creates a user with a fresh invite code
        /// </summary>
        /// <param name="id">Telegram identifier</param>
        /// <param name="firstName">First name from Telegram</param>
        public User(long id, string firstName)
        {
            Id = id;
            FirstName = firstName ?? string.Empty;
            InviteCode = NewInviteCode();
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Telegram identifier
        /// </summary>
        public long Id { get; private set; }

        /// <summary>
        /// First name from Telegram
        /// </summary>
        public string FirstName { get; private set; }

        /// <summary>
        /// Secret code of the personal invite link
        /// </summary>
        public string InviteCode { get; private set; }

        #endregion Properties

        #region Methods

        /// <summary>
        /// Keeps the name in step with Telegram
        /// </summary>
        /// <param name="firstName">Current first name</param>
        public void Rename(string firstName)
        {
            FirstName = firstName ?? string.Empty;
        }

        /// <summary>
        /// Replaces the invite code, so links sent before stop working
        /// </summary>
        public void RotateInviteCode()
        {
            InviteCode = NewInviteCode();
        }

        /// <summary>
        /// A random code of 16 characters
        /// </summary>
        private static string NewInviteCode() => Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(8));

        #endregion Methods
    }
}
