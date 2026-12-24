using SipAndTell.Application.Catalog.Models.Enums;
using SipAndTell.Application.Common.SeedWork;

namespace SipAndTell.Application.Catalog.Models.Entities
{
    /// <summary>
    /// Tea in the catalog
    /// </summary>
    public class Tea : IAggregateRoot
    {
        #region Constants

        /// <summary>
        /// Longest tea name
        /// </summary>
        public const int MaxNameLength = 200;

        #endregion Constants

        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected Tea()
        {
            Name = string.Empty;
            NormalizedName = string.Empty;
        }

        /// <summary>
        /// Creates a tea
        /// </summary>
        /// <param name="name">Name</param>
        /// <param name="type">Tea type</param>
        /// <param name="ownerId">Who added it (Telegram identifier), null for a tea from the shared list</param>
        /// <param name="status">Catalog status</param>
        public Tea(string name, TeaType type, long? ownerId, CatalogStatus status)
        {
            if (string.IsNullOrWhiteSpace(name))
            {
                throw new ArgumentException("Tea name must not be empty", nameof(name));
            }

            if (name.Trim().Length > MaxNameLength)
            {
                throw new ArgumentException("Tea name is too long", nameof(name));
            }

            // The JSON converter accepts "Black, White" as a combined value that has no name and cannot be sent back.
            if (!Enum.IsDefined(type))
            {
                throw new ArgumentOutOfRangeException(nameof(type), "Unknown tea type");
            }

            Id = Guid.NewGuid();
            Name = name.Trim();
            NormalizedName = Normalize(name);
            Type = type;
            OwnerId = ownerId;
            Status = status;
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Identifier
        /// </summary>
        public Guid Id { get; private set; }

        /// <summary>
        /// Name
        /// </summary>
        public string Name { get; private set; }

        /// <summary>
        /// Lower-case name used for search
        /// </summary>
        public string NormalizedName { get; private set; }

        /// <summary>
        /// Tea type
        /// </summary>
        public TeaType Type { get; private set; }

        /// <summary>
        /// Who added it (Telegram identifier)
        /// </summary>
        public long? OwnerId { get; private set; }

        /// <summary>
        /// Catalog status
        /// </summary>
        public CatalogStatus Status { get; private set; }

        /// <summary>
        /// Reference text, null until the AI writes it
        /// </summary>
        public TeaAbout? About { get; private set; }

        #endregion Properties

        #region Methods

        /// <summary>
        /// Normalises a name for search
        /// </summary>
        /// <param name="name">Name</param>
        /// <returns>The name without extra spaces, in lower case</returns>
        public static string Normalize(string name)
        {
            return name.Trim().ToLowerInvariant();
        }

        /// <summary>
        /// Confirms the tea after a check: everyone can see it from now on
        /// </summary>
        public void Confirm()
        {
            Status = CatalogStatus.Confirmed;
        }

        /// <summary>
        /// Rejects the tea: it stays visible to its author only
        /// </summary>
        public void Reject()
        {
            Status = CatalogStatus.Rejected;
        }

        /// <summary>
        /// Saves the reference text
        /// </summary>
        /// <param name="about">Reference text</param>
        public void Describe(TeaAbout? about)
        {
            About = about;
        }

        #endregion Methods
    }
}
