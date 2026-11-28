using MediatR;
using SipAndTell.Application.Accounts.Commands;
using SipAndTell.Application.Accounts.Models.Entities;
using SipAndTell.Application.Accounts.Repositories;

namespace SipAndTell.Infrastructure.Accounts.CommandHandlers
{
    /// <summary>
    /// Creates or renames the user
    /// </summary>
    public class EnsureUserCommandHandler : IRequestHandler<EnsureUserCommand, string>
    {
        #region Fields

        /// <summary>
        /// User repository
        /// </summary>
        private readonly IUserRepository _users;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="users">User repository</param>
        public EnsureUserCommandHandler(IUserRepository users)
        {
            _users = users ?? throw new ArgumentNullException(nameof(users));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<string> Handle(EnsureUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _users.GetAsync(request.UserId, cancellationToken);
            if (user is null)
            {
                user = new User(request.UserId, request.FirstName);
                _users.Add(user);
            }
            else
            {
                user.Rename(request.FirstName);
            }

            await _users.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            return user.InviteCode;
        }

        #endregion Methods
    }
}
