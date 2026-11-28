using MediatR;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Repositories;
using SipAndTell.Application.Photos.Repositories;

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

        /// <summary>
        /// Photo repository
        /// </summary>
        private readonly IPhotoRepository _photos;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="eveningRepository">Tea session repository</param>
        /// <param name="photos">Photo repository</param>
        public DeleteEveningCommandHandler(IEveningRepository eveningRepository, IPhotoRepository photos)
        {
            _eveningRepository = eveningRepository ?? throw new ArgumentNullException(nameof(eveningRepository));
            _photos = photos ?? throw new ArgumentNullException(nameof(photos));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(DeleteEveningCommand request, CancellationToken cancellationToken)
        {
            var evening = await _eveningRepository.GetOwnedAsync(request.EveningId, request.OwnerId, cancellationToken) ?? throw new EveningNotFoundException();
            foreach (var photo in await _photos.ListOwnedAsync(evening.Id, request.OwnerId, cancellationToken))
            {
                _photos.Remove(photo);
            }

            _eveningRepository.Remove(evening);
            await _eveningRepository.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
