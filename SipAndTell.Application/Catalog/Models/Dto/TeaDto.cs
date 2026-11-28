using SipAndTell.Application.Catalog.Models.Entities;
using SipAndTell.Application.Catalog.Models.Enums;

namespace SipAndTell.Application.Catalog.Models.Dto
{
    /// <summary>
    /// Tea for the catalog screen
    /// </summary>
    /// <param name="Id">Identifier</param>
    /// <param name="Name">Name</param>
    /// <param name="Type">Tea type</param>
    /// <param name="Status">Catalog status</param>
    /// <param name="About">Reference text or null</param>
    public record TeaDto(Guid Id, string Name, TeaType Type, CatalogStatus Status, TeaAbout? About);
}
