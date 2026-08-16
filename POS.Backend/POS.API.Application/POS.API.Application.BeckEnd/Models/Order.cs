using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class Order
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        // Who placed the order
        public string ConsultantId { get; set; } = string.Empty;

        [MaxLength(200)]
        public string ConsultantName { get; set; } = string.Empty;

        [MaxLength(200)]
        public string ConsultantEmail { get; set; } = string.Empty;

        // Order items (stored as JSON string for simplicity)
        public string ItemsJson { get; set; } = "[]";

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        // Status: pending, confirmed, processing, shipped, delivered, cancelled
        [MaxLength(50)]
        public string Status { get; set; } = "pending";

        // Delivery info
        public string? DeliveryAgentId { get; set; }

        [MaxLength(200)]
        public string? DeliveryAgentName { get; set; }

        [MaxLength(500)]
        public string? DeliveryAddress { get; set; }

        // Payment
        [MaxLength(50)]
        public string PaymentMethod { get; set; } = "cash";

        [MaxLength(50)]
        public string PaymentStatus { get; set; } = "unpaid";

        // StandardUser (for standardUser-specific order views)
        public string StandardUserId { get; set; } = string.Empty;

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedDate { get; set; }

        // Proof-of-Delivery: a system-generated code emailed to client,
        // which the delivery person must enter to confirm delivery.
        [MaxLength(10)]
        public string? DeliveryConfirmationCode { get; set; }

        public DateTime? DeliveryCodeExpiration { get; set; }
    }

    // DTO for order items stored in ItemsJson
    public class OrderItem
    {
        public string ProductId { get; set; } = string.Empty;
        public string ProductTitle { get; set; } = string.Empty;
        public string ProductImageUrl { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public decimal LineTotal => UnitPrice * Quantity;
    }
}
