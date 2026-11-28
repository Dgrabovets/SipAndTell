using MediatR;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;

namespace SipAndTell.Infrastructure.Accounts.CommandHandlers
{
    /// <summary>
    /// Ends a friendship and replaces both invite codes. Removing a person who is not a friend does nothing.
    /// </summary>
    public class RemoveFriendCommandHandler : IRequestHandler<RemoveFriendCommand>
    {
        #region Fields

        /// <summary>
        /// Friendship repository
        /// </summary>
        private readonly IFriendshipRepository _friendships;

        /// <summary>
        /// User repository
        /// </summary>
        private readonly IUserRepository _users;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="friendships">Friendship repository</param>
        /// <param name="users">User repository</param>
        public RemoveFriendCommandHandler(IFriendshipRepository friendships, IUserRepository users)
        {
            _friendships = friendships ?? throw new ArgumentNullException(nameof(friendships));
            _users = users ?? throw new ArgumentNullException(nameof(users));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(RemoveFriendCommand request, CancellationToken cancellationToken)
        {
            var friendship = await _friendships.GetAsync(request.UserId, request.FriendId, cancellationToken);
            if (friendship is null)
            {
                return;
            }

            _friendships.Remove(friendship);
            // Old invite links of both people stop working, otherwise the removed one could use them to come back.
            (await _users.GetAsync(request.UserId, cancellationToken))?.RotateInviteCode();
            (await _users.GetAsync(request.FriendId, cancellationToken))?.RotateInviteCode();
            await _friendships.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
