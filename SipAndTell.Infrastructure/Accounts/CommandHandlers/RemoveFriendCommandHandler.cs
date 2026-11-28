using MediatR;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;

namespace SipAndTell.Infrastructure.Accounts.CommandHandlers
{
    /// <summary>
    /// Ends a friendship. Removing a person who is not a friend does nothing.
    /// </summary>
    public class RemoveFriendCommandHandler : IRequestHandler<RemoveFriendCommand>
    {
        #region Fields

        /// <summary>
        /// Friendship repository
        /// </summary>
        private readonly IFriendshipRepository _friendships;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="friendships">Friendship repository</param>
        public RemoveFriendCommandHandler(IFriendshipRepository friendships)
        {
            _friendships = friendships ?? throw new ArgumentNullException(nameof(friendships));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(RemoveFriendCommand request, CancellationToken cancellationToken)
        {
            var friendship = await _friendships.GetAsync(request.UserId, request.FriendId, cancellationToken);
            if (friendship is not null)
            {
                _friendships.Remove(friendship);
                await _friendships.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            }
        }

        #endregion Methods
    }
}
