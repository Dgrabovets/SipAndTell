using MediatR;
using SipAndTell.Application.Drafts.Commands;
using SipAndTell.Application.Drafts.Exceptions;
using SipAndTell.Application.Drafts.Repositories;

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

        #endregion Fields

        #region Constructor

        /// <summary>
        /// Creates the handler
        /// </summary>
        /// <param name="drafts">Draft repository</param>
        public DeleteDraftCommandHandler(IDraftRepository drafts)
        {
            _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
        }

        #endregion Constructor

        #region Methods

        /// <inheritdoc />
        public async Task Handle(DeleteDraftCommand request, CancellationToken cancellationToken)
        {
            var draft = await _drafts.GetOwnedAsync(request.DraftId, request.OwnerId, cancellationToken) ?? throw new DraftNotFoundException();
            _drafts.Remove(draft);
            await _drafts.UnitOfWork.SaveEntitiesAsync(cancellationToken);
        }

        #endregion Methods
    }
}
