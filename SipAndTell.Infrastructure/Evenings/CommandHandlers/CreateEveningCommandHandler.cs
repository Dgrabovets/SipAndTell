using MediatR;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Catalog.Repositories;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Models.Entities;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Evenings.CommandHandlers
{
    /// <summary>
    /// Handles the command that adds a tea session. The tea and the session are saved in one transaction.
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

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="teaRepository">Tea repository</param>
        /// <param name="eveningRepository">Tea session repository</param>
        public CreateEveningCommandHandler(ITeaRepository teaRepository, IEveningRepository eveningRepository)
        {
            _teaRepository = teaRepository ?? throw new ArgumentNullException(nameof(teaRepository));
            _eveningRepository = eveningRepository ?? throw new ArgumentNullException(nameof(eveningRepository));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task<Guid> Handle(CreateEveningCommand request, CancellationToken cancellationToken)
        {
            var tea = await FindOrCreateTeaAsync(request, cancellationToken);
            var evening = new Evening(request.OwnerId, tea.Id, request.Score, request.Place, request.Time, request.Mood, request.Effects, request.Review, request.DrankAt);
            _eveningRepository.Add(evening);
            await _eveningRepository.UnitOfWork.SaveEntitiesAsync(cancellationToken);
            return evening.Id;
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
