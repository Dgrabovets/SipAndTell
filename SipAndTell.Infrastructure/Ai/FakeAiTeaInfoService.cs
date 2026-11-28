using SipAndTell.Application.Ai.Services;
using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;

namespace SipAndTell.Infrastructure.Ai
{
    /// <summary>
    /// Fake reference writer: returns a placeholder text. A real model is connected once the owner picks it.
    /// </summary>
    public class FakeAiTeaInfoService : IAiTeaInfoService
    {
        #region Methods

        /// <inheritdoc />
        public Task<TeaAbout?> DescribeAsync(string name, TeaType type, CancellationToken cancellationToken = default)
        {
            return Task.FromResult<TeaAbout?>(new TeaAbout(string.Empty, string.Empty, [], $"Справка о чае «{name}» появится, когда подключим ИИ.", string.Empty, string.Empty));
        }

        #endregion Methods
    }
}
