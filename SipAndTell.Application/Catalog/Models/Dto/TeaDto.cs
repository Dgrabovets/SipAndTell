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
    public record TeaDto(Guid Id, string Name, TeaType Type, CatalogStatus Status);
}
