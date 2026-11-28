using MediatR;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Repositories;
using SipAndTell.Application.Photos.Commands;
using SipAndTell.Application.Photos.Models.Entities;
using SipAndTell.Application.Photos.Repositories;

namespace SipAndTell.Infrastructure.Photos.CommandHandlers
{
    /// <summary>
    /// Puts, replaces or removes a photo. Someone else's tea session looks like a missing one.
    /// </summary>
    public class SetPhotoCommandHandler : IRequestHandler<SetPhotoCommand>
    {
        #region Fields

        /// <summary>
        /// Tea session repository
        /// </summary>
        private readonly IEveningRepository _evenings;

        /// <summary>
        /// Photo repository
        /// </summary>
        private readonly IPhotoRepository _photos;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="evenings">Tea session repository</param>
        /// <param name="photos">Photo repository</param>
        public SetPhotoCommandHandler(IEveningRepository evenings, IPhotoRepository photos)
        {
            _evenings = evenings ?? throw new ArgumentNullException(nameof(evenings));
            _photos = photos ?? throw new ArgumentNullException(nameof(photos));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(SetPhotoCommand request, CancellationToken cancellationToken)
        {
            if (await _evenings.GetOwnedAsync(request.EveningId, request.OwnerId, cancellationToken) is null)
            {
                throw new EveningNotFoundException();
            }

            var current = (await _photos.ListOwnedAsync(request.EveningId, request.OwnerId, cancellationToken)).FirstOrDefault(p => p.Kind == request.Kind);
            if (request.Data is null)
            {
                if (current is not null)
                {
                    _photos.Remove(current);
                }
            }
            else if (current is null)
            {
                _photos.Add(new Photo(request.EveningId, request.OwnerId, request.Kind, request.Data));
            }
            else
            {
                current.Replace(request.Data);
            }

            await _photos.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
