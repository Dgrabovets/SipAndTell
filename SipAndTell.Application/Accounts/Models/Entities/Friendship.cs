using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Accounts.Models.Entities
{
    /// <summary>
    /// Friendship of two people, stored once with the smaller identifier first
    /// </summary>
    public class Friendship : IAggregateRoot
    {
        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected Friendship()
        {
        }

        /// <summary>
        /// Creates a friendship
        /// </summary>
        /// <param name="one">One person</param>
        /// <param name="other">The other person</param>
        public Friendship(long one, long other)
        {
            if (one == other)
            {
                throw new ArgumentException("A person cannot befriend themselves", nameof(other));
            }

            UserId = Math.Min(one, other);
            FriendId = Math.Max(one, other);
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// The smaller identifier of the pair
        /// </summary>
        public long UserId { get; private set; }

        /// <summary>
        /// The bigger identifier of the pair
        /// </summary>
        public long FriendId { get; private set; }

        #endregion Properties
    }
}
