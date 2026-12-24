using MediatR;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Catalog.Repositories;
using SipAndTell.Application.Drafts.Repositories;
using SipAndTell.Application.Photos.Models.Entities;
using SipAndTell.Application.Photos.Repositories;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Models.Entities;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Evenings.CommandHandlers
{
    /// <summary>
    /// Handles the command that adds a tea session. The tea, the session and the removal of its draft are saved in one transaction.
    /// </summary>
    public class CreateEveningCommandHandler : IRequestHandler<CreateEveningCommand, Guid>
    {
        #region Fields

        /// <summary>
        /// Tea repository
        /// </summary>
        private readonly ITeaRepository _teaRepository;

        /// <summary>
        /// Tea session repository
        /// </summary>
        private readonly IEveningRepository _eveningRepository;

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
        /// <param name="teaRepository">Tea repository</param>
        /// <param name="eveningRepository">Tea session repository</param>
        /// <param name="drafts">Draft repository</param>
        /// <param name="photos">Photo repository</param>
        public CreateEveningCommandHandler(ITeaRepository teaRepository, IEveningRepository eveningRepository, IDraftRepository drafts, IPhotoRepository photos)
        {
            _teaRepository = teaRepository ?? throw new ArgumentNullException(nameof(teaRepository));
            _eveningRepository = eveningRepository ?? throw new ArgumentNullException(nameof(eveningRepository));
            _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
            _photos = photos ?? throw new ArgumentNullException(nameof(photos));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<Guid> Handle(CreateEveningCommand request, CancellationToken cancellationToken)
        {
            var tea = await FindOrCreateTeaAsync(request, cancellationToken);
            // The answer to the first save was lost and the person pressed the button again, maybe after an edit.
            var evening = request.Id is { } id ? await _eveningRepository.GetOwnedAsync(id, request.OwnerId, cancellationToken) : null;
            if (evening is null)
            {
                evening = new Evening(request.OwnerId, tea.Id, request.Score, request.Place, request.Time, request.Mood, request.Effects, request.Review, request.DrankAt, request.Id);
                _eveningRepository.Add(evening);
            }
            else
            {
                evening.MoveTo(tea.Id);
                evening.Update(request.Score, request.Place, request.Time, request.Mood, request.Effects, request.Review);
            }

            await UseDraftAsync(request, evening.Id, cancellationToken);
            await _eveningRepository.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            return evening.Id;
        }

        /// <summary>
        /// Moves the draft's photo to the session and removes the draft. A draft that is already gone is not an error.
        /// </summary>
        private async Task UseDraftAsync(CreateEveningCommand request, Guid eveningId, CancellationToken cancellationToken)
        {
            if (request.DraftId is not { } draftId || await _drafts.GetOwnedAsync(draftId, request.OwnerId, cancellationToken) is not { } draft)
            {
                return;
            }

            foreach (var photo in await _photos.ListOwnedAsync(draft.Id, request.OwnerId, cancellationToken))
            {
                _photos.Add(new Photo(eveningId, request.OwnerId, photo.Kind, photo.Data));
                _photos.Remove(photo);
            }

            _drafts.Remove(draft);
        }

        /// <summary>
        /// Takes a known tea or creates a new one, visible only to its author until checked
        /// </summary>
        private async Task<Tea> FindOrCreateTeaAsync(CreateEveningCommand request, CancellationToken cancellationToken)
        {
            if (request.TeaId is { } teaId)
            {
                return await _teaRepository.GetVisibleAsync(teaId, request.OwnerId, cancellationToken) ?? throw new TeaNotFoundException();
            }

            if (string.IsNullOrWhiteSpace(request.NewTeaName) || request.NewTeaType is null)
            {
                throw new ArgumentException("A tea is required: an identifier, or a name and a type");
            }

            var existing = await _teaRepository.FindVisibleByNameAsync(request.NewTeaName, request.OwnerId, cancellationToken);
            if (existing is not null)
            {
                return existing;
            }

            var created = new Tea(request.NewTeaName, request.NewTeaType.Value, request.OwnerId, CatalogStatus.Pending);
            _teaRepository.Add(created);
            return created;
        }

        #endregion Methods
    }
}
