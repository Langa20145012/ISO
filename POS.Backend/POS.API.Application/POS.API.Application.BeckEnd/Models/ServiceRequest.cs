using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class ServiceRequest
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        public string ServiceId { get; set; } = string.Empty;

        [Required]
        public string ConsultantId { get; set; } = string.Empty;

        [Required]
        public string StandardUserId { get; set; } = string.Empty;

        [MaxLength(50)]
        public string Status { get; set; } = "Pending"; // Pending, Accepted, Completed, Rejected

        public DateTime? ScheduledDate { get; set; }

        [MaxLength(2000)]
        public string Notes { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal? AgreedPrice { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }

        [MaxLength(10)]
        public string? CompletionConfirmationCode { get; set; }

        public DateTime? CompletionCodeExpiration { get; set; }

        public int? Rating { get; set; }

        [MaxLength(1000)]
        public string? ReviewComment { get; set; }
    }
}
