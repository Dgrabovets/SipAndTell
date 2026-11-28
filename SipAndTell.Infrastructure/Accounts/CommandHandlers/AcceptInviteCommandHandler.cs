using MediatR;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Exceptions;
using SipAndTell.Application.Accounts.Models.Dto;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;

namespace SipAndTell.Infrastructure.Accounts.CommandHandlers
{
    /// <summary>
    /// Makes two people friends by an invite code
    /// </summary>
    public class AcceptInviteCommandHandler : IRequestHandler<AcceptInviteCommand, FriendDto>
    {
        #region Fields

        /// <summary>
        /// User repository
        /// </summary>
        private readonly IUserRepository _users;

        /// <summary>
        /// Friendship repository
        /// </summary>
        private readonly IFriendshipRepository _friendships;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="users">User repository</param>
        /// <param name="friendships">Friendship repository</param>
        public AcceptInviteCommandHandler(IUserRepository users, IFriendshipRepository friendships)
        {
            _users = users ?? throw new ArgumentNullException(nameof(users));
            _friendships = friendships ?? throw new ArgumentNullException(nameof(friendships));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<FriendDto> Handle(AcceptInviteCommand request, CancellationToken cancellationToken)
        {
            var inviter = await _users.FindByInviteCodeAsync(request.Code ?? string.Empty, cancellationToken);
            if (inviter is null || inviter.Id == request.UserId)
            {
                throw new InviteNotFoundException();
            }

            if (await _users.GetAsync(request.UserId, cancellationToken) is null)
            {
                _users.Add(new User(request.UserId, request.FirstName));
            }

            if (await _friendships.GetAsync(request.UserId, inviter.Id, cancellationToken) is null)
            {
                _friendships.Add(new Friendship(request.UserId, inviter.Id));
            }

            await _friendships.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            return new FriendDto(inviter.Id, inviter.FirstName);
        }

        #endregion Methods
    }
}
