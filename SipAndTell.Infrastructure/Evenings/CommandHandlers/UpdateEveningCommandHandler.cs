using MediatR;
using SipAndTell.Application.Evenings.Commands;
using SipAndTell.Application.Evenings.Exceptions;
using SipAndTell.Application.Evenings.Repositories;

namespace SipAndTell.Infrastructure.Evenings.CommandHandlers
{
    /// <summary>
    /// Edits the user's own tea session. Someone else's session looks like a missing one.
    /// </summary>
    public class UpdateEveningCommandHandler : IRequestHandler<UpdateEveningCommand>
    {
        #region Fields

        /// <summary>
        /// Tea session repository
        /// </summary>
        private readonly IEveningRepository _evenings;

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="evenings">Tea session repository</param>
        public UpdateEveningCommandHandler(IEveningRepository evenings)
        {
            _evenings = evenings ?? throw new ArgumentNullException(nameof(evenings));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(UpdateEveningCommand request, CancellationToken cancellationToken)
        {
            var evening = await _evenings.GetOwnedAsync(request.EveningId, request.OwnerId, cancellationToken) ?? throw new EveningNotFoundException();
            evening.Update(request.Score, request.Place, request.Time, request.Mood, request.Effects, request.Review);
            await _evenings.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
