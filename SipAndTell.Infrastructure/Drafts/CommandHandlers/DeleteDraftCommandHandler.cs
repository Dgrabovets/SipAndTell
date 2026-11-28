using MediatR;
using SipAndTell.Application.Drafts.Commands;
using SipAndTell.Application.Drafts.Exceptions;
using SipAndTell.Application.Drafts.Repositories;
using SipAndTell.Application.Photos.Repositories;

namespace SipAndTell.Infrastructure.Drafts.CommandHandlers
{
    /// <summary>
    /// Removes the user's own draft
    /// </summary>
    public class DeleteDraftCommandHandler : IRequestHandler<DeleteDraftCommand>
    {
        #region Fields

        /// <summary>
        /// Draft repository
        /// </summary>
        private readonly IDraftRepository _drafts;

        /// <summary>
        /// Photo repository
        /// </summary>
        private readonly IPhotoRepository _photos;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="drafts">Draft repository</param>
        /// <param name="photos">Photo repository</param>
        public DeleteDraftCommandHandler(IDraftRepository drafts, IPhotoRepository photos)
        {
            _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
            _photos = photos ?? throw new ArgumentNullException(nameof(photos));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(DeleteDraftCommand request, CancellationToken cancellationToken)
        {
            var draft = await _drafts.GetOwnedAsync(request.DraftId, request.OwnerId, cancellationToken) ?? throw new DraftNotFoundException();
            foreach (var photo in await _photos.ListOwnedAsync(draft.Id, request.OwnerId, cancellationToken))
            {
                _photos.Remove(photo);
            }

            _drafts.Remove(draft);
            await _drafts.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
