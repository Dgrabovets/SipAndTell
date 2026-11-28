namespace SipAndTell.Application.Catalog.Models.Enums
{
    /// <summary>
    /// Status of a tea in the catalog
    /// </summary>
    public enum CatalogStatus
    {
        /// <summary>
        /// Waiting for a check: visible to the author only
        /// </summary>
        Pending = 0,

        /// <summary>
        /// Checked: visible to everyone
        /// </summary>
        Confirmed = 1,

        /// <summary>
        /// Rejected by an administrator: visible to the author only
        /// </summary>
        Rejected = 2
    }
}
