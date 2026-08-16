using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class OrderItemDTO
    {
        public string ProductId { get; set; } = string.Empty;
        public string ProductTitle { get; set; } = string.Empty;
        public string ProductImageUrl { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
    }

    public class OrderCreateDTO
    {
        [Required]
        public string ConsultantId { get; set; } = string.Empty;
        public string ConsultantName { get; set; } = string.Empty;
        public string ConsultantEmail { get; set; } = string.Empty;

        [Required]
        [MinLength(1, ErrorMessage = "Order must have at least one item")]
        public List<OrderItemDTO> Items { get; set; } = new();

        public string StandardUserId { get; set; } = string.Empty;
        public string? DeliveryAddress { get; set; }
        public string PaymentMethod { get; set; } = "cash";
    }

    public class OrderUpdateDTO
    {
        [MaxLength(50)]
        public string? Status { get; set; }

        public string? DeliveryAgentId { get; set; }
        public string? DeliveryAgentName { get; set; }

        [MaxLength(50)]
        public string? PaymentStatus { get; set; }
    }

    public class OrderResponseDTO
    {
        public string Id { get; set; } = string.Empty;
        public string ConsultantId { get; set; } = string.Empty;
        public string ConsultantName { get; set; } = string.Empty;
        public string ConsultantEmail { get; set; } = string.Empty;
        public List<OrderItemDTO> Items { get; set; } = new();
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? DeliveryAgentId { get; set; }
        public string? DeliveryAgentName { get; set; }
        public string? DeliveryAddress { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string StandardUserId { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        /// <summary>True when a delivery code was generated and is still valid (not yet confirmed).</summary>
        public bool HasPendingDeliveryCode { get; set; }
    }

    public class ConfirmDeliveryRequestDTO
    {
        [Required]
        [MaxLength(10)]
        public string Code { get; set; } = string.Empty;

        public string? DeliveryAgentId { get; set; }
        public string? DeliveryAgentName { get; set; }
    }
}
