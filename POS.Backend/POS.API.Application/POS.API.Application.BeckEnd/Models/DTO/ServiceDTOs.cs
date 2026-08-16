using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class ServiceCreateDTO
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Range(0, double.MaxValue, ErrorMessage = "Price must be at least 0")]
        public decimal Price { get; set; }

        [MaxLength(50)]
        public string PricingType { get; set; } = "Quote";

        [Required]
        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [MaxLength(500)]
        public string ImageUrl { get; set; } = string.Empty;

        [MaxLength(200)]
        public string ServiceArea { get; set; } = string.Empty;

        public string StandardUserId { get; set; } = string.Empty;
        public string StandardUserName { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
    }

    public class ServiceUpdateDTO
    {
        [MaxLength(200)]
        public string? Title { get; set; }

        [MaxLength(2000)]
        public string? Description { get; set; }

        [Range(0, double.MaxValue)]
        public decimal? Price { get; set; }

        [MaxLength(50)]
        public string? PricingType { get; set; }

        [MaxLength(100)]
        public string? Category { get; set; }

        [MaxLength(500)]
        public string? ImageUrl { get; set; }

        [MaxLength(200)]
        public string? ServiceArea { get; set; }

        public bool? IsActive { get; set; }
    }

    public class ServiceResponseDTO
    {
        public string Id { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string PricingType { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public string ServiceArea { get; set; } = string.Empty;
        public string StandardUserId { get; set; } = string.Empty;
        public string StandardUserName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }

    public class ServiceRequestCreateDTO
    {
        [Required]
        public string ServiceId { get; set; } = string.Empty;

        [Required]
        public string StandardUserId { get; set; } = string.Empty;

        public string ConsultantId { get; set; } = string.Empty;

        public DateTime? ScheduledDate { get; set; }

        [MaxLength(2000)]
        public string Notes { get; set; } = string.Empty;
    }

    public class ServiceRequestResponseDTO
    {
        public string Id { get; set; } = string.Empty;
        public string ServiceId { get; set; } = string.Empty;
        public string ConsultantId { get; set; } = string.Empty;
        public string StandardUserId { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime? ScheduledDate { get; set; }
        public string Notes { get; set; } = string.Empty;
        public decimal? AgreedPrice { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public bool HasPendingCompletionCode { get; set; }
        public int? Rating { get; set; }
        public string? ReviewComment { get; set; }
        
        // Navigation properties for convenience if needed later, but keep it flat for now.
    }

    public class ServiceRequestStatusUpdateDTO
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }

    public class ConfirmServiceCompletionRequestDTO
    {
        [Required]
        [MaxLength(10)]
        public string Code { get; set; } = string.Empty;
    }

    public class RateServiceRequestDTO
    {
        [Required]
        [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5.")]
        public int Rating { get; set; }

        [MaxLength(1000)]
        public string? ReviewComment { get; set; }
    }
}
