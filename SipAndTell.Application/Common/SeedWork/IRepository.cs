namespace SipAndTell.Application.Common.SeedWork
{
    /// <summary>
    /// Aggregate repository
    /// </summary>
    /// <typeparam name="T">Aggregate root type</typeparam>
    public interface IRepository<T> where T : IAggregateRoot
    {
        /// <summary>
        /// Unit of work of the repository
        /// </summary>
        IUnitOfWork UnitOfWork { get; }
    }
}
