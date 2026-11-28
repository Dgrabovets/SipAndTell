using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;

namespace SipAndTell.Application.Ai.Services
{
    /// <summary>
    /// Writes the reference text about a tea
    /// </summary>
    public interface IAiTeaInfoService
    {
        /// <summary>
        /// Describes a tea
        /// </summary>
        /// <param name="name">Tea name</param>
        /// <param name="type">Tea type</param>
        /// <param name="cancellationToken">Cancellation token</param>
        /// <returns>Reference text or null when nothing reliable is known</returns>
        Task<TeaAbout?> DescribeAsync(string name, TeaType type, CancellationToken cancellationToken = default);
    }
}
