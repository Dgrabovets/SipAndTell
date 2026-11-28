using SipAndTell.Application.Common.SeedWork;
using SipAndTell.Application.Photos.Models.Enums;

namespace SipAndTell.Application.Photos.Models.Entities
{
    /// <summary>
    /// A JPEG photo of a tea session or of a bot draft. Only its owner can see it.
    /// </summary>
    public class Photo : IAggregateRoot
    {
        #region Constants

        /// <summary>
        /// Largest accepted file. The client shrinks photos far below it.
        /// </summary>
        public const int MaxBytes = 5_000_000;

        #endregion Constants

        #region Constructor

        /// <summary>
        /// Constructor for EF
        /// </summary>
        protected Photo()
        {
            Data = [];
        }

        /// <summary>
        /// Creates a photo
        /// </summary>
        /// <param name="subjectId">Tea session or draft the photo belongs to</param>
        /// <param name="ownerId">Whose photo</param>
        /// <param name="kind">What it shows</param>
        /// <param name="data">JPEG file</param>
        public Photo(Guid subjectId, long ownerId, PhotoKind kind, byte[] data)
        {
            SubjectId = subjectId;
            OwnerId = ownerId;
            Kind = kind;
            Data = [];
            Replace(data);
        }

        #endregion Constructor

        #region Properties

        /// <summary>
        /// Tea session or draft the photo belongs to
        /// </summary>
        public Guid SubjectId { get; private set; }

        /// <summary>
        /// Whose photo
        /// </summary>
        public long OwnerId { get; private set; }

        /// <summary>
        /// What it shows
        /// </summary>
        public PhotoKind Kind { get; private set; }

        /// <summary>
        /// JPEG file
        /// </summary>
        public byte[] Data { get; private set; }

        #endregion Properties

        #region Methods

        /// <summary>
        /// Whether a file is a JPEG of an accepted size
        /// </summary>
        /// <param name="data">File</param>
        /// <returns>True when it can be stored</returns>
        public static bool IsAcceptable(byte[]? data)
        {
            return data is { Length: > 3 and <= MaxBytes } && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF;
        }

        /// <summary>
        /// Puts another file into the same place
        /// </summary>
        /// <param name="data">JPEG file</param>
        public void Replace(byte[] data)
        {
            if (!IsAcceptable(data))
            {
                throw new ArgumentException("A photo must be a JPEG file up to 5 MB", nameof(data));
            }

            Data = data;
        }

        #endregion Methods
    }
}
