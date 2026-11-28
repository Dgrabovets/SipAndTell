using MediatR;
using SipAndTell.Application.Accounts.Services;
using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Catalog.Commands;
using SipAndTell.Application.Catalog.Exceptions;
using SipAndTell.Application.Catalog.Repositories;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Catalog.CommandHandlers
{
    /// <summary>
    /// Approves or rejects a new tea. An approved tea gets its reference text.
    /// </summary>
    public class ModerateTeaCommandHandler : IRequestHandler<ModerateTeaCommand>
    {
        #region Fields

        /// <summary>
        /// Tea repository
        /// </summary>
        private readonly ITeaRepository _teas;

        /// <summary>
        /// Who may check teas
        /// </summary>
        private readonly IAdminPolicy _admins;

        /// <summary>
        /// Reference text writer
        /// </summary>
        private readonly IAiTeaInfoService _info;

        /// <summary>
        /// Tea session repository
        /// </summary>
        private readonly IEveningRepository _evenings;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="teas">Tea repository</param>
        /// <param name="admins">Who may check teas</param>
        /// <param name="info">Reference text writer</param>
        public ModerateTeaCommandHandler(ITeaRepository teas, IAdminPolicy admins, IAiTeaInfoService info, IEveningRepository evenings)
        {
            _teas = teas ?? throw new ArgumentNullException(nameof(teas));
            _admins = admins ?? throw new ArgumentNullException(nameof(admins));
            _info = info ?? throw new ArgumentNullException(nameof(info));
            _evenings = evenings ?? throw new ArgumentNullException(nameof(evenings));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(ModerateTeaCommand request, CancellationToken cancellationToken)
        {
            if (!_admins.IsAdmin(request.UserId))
            {
                throw new AdminRequiredException();
            }

            var tea = await _teas.GetAnyAsync(request.TeaId, cancellationToken) ?? throw new TeaNotFoundException();
            var twin = request.Approve ? await _teas.FindConfirmedByNameAsync(tea.NormalizedName, cancellationToken) : null;
            if (twin is not null && twin.Id != tea.Id)
            {
                // Sessions move to the confirmed tea and the duplicate is removed, all in one save.
                foreach (var evening in await _evenings.ListByTeaAsync(tea.Id, cancellationToken))
                {
                    evening.MoveTo(twin.Id);
                }

                _teas.Remove(tea);
            }
            else if (request.Approve)
            {
                tea.Confirm();
                tea.Describe(await _info.DescribeAsync(tea.Name, tea.Type, cancellationToken));
            }
            else
            {
                tea.Reject();
            }

            await _teas.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
