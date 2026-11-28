using MediatR;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Evenings.CommandHandlers
{
    /// <summary>
    /// Handles the command that deletes the user's own tea session. Someone else's session looks like a missing one.
    /// </summary>
    public class DeleteEveningCommandHandler : IRequestHandler<DeleteEveningCommand>
    {
        #region Fields

        /// <summary>
        /// Tea session repository
        /// </summary>
        private readonly IEveningRepository _eveningRepository;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="eveningRepository">Tea session repository</param>
        public DeleteEveningCommandHandler(IEveningRepository eveningRepository)
        {
            _eveningRepository = eveningRepository ?? throw new ArgumentNullException(nameof(eveningRepository));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(DeleteEveningCommand request, CancellationToken cancellationToken)
        {
            var evening = await _eveningRepository.GetOwnedAsync(request.EveningId, request.OwnerId, cancellationToken) ?? throw new EveningNotFoundException();
            _eveningRepository.Remove(evening);
            await _eveningRepository.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
