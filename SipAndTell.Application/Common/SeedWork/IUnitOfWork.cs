namespace SipAndTell.Application.Common.SeedWork
{
    /// <summary>
    /// Unit of work: saves aggregate changes in one transaction
    /// </summary>
    public interface IUnitOfWork
    {
        /// <summary>
        /// Saves all changes
        /// </summary>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>true when the changes are saved</returns>
        Task<bool> SaveEntitiesAsync(CancellationToken cancellationToken = default);
    }
}
