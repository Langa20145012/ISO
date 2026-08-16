using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class SupplierDTO
    {
        public Guid Id { get; set; }
        [Required]
        public string Name { get; set; } = string.Empty;
        public string? ContactPerson { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
    }

    public class PurchaseOrderRequestDTO
    {
        [Required]
        public Guid SupplierId { get; set; }
        public DateTime? ExpectedDeliveryDate { get; set; }
        public string? Notes { get; set; }
        public string? CreatedByUserId { get; set; }

        public List<PurchaseOrderItemRequestDTO> Items { get; set; } = new List<PurchaseOrderItemRequestDTO>();
    }

    public class PurchaseOrderItemRequestDTO
    {
        [Required]
        public string ProductId { get; set; } = string.Empty;
        [Required]
        public int QuantityOrdered { get; set; }
        public decimal UnitCost { get; set; }
    }

    public class PurchaseOrderResponseDTO
    {
        public Guid Id { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public Guid SupplierId { get; set; }
        public string SupplierName { get; set; } = string.Empty;
        public DateTime OrderDate { get; set; }
        public DateTime? ExpectedDeliveryDate { get; set; }
        public DateTime? ReceivedDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string? Notes { get; set; }
        public List<PurchaseOrderItemResponseDTO> Items { get; set; } = new List<PurchaseOrderItemResponseDTO>();
    }

    public class PurchaseOrderItemResponseDTO
    {
        public Guid Id { get; set; }
        public string ProductId { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public int QuantityOrdered { get; set; }
        public int QuantityReceived { get; set; }
        public decimal UnitCost { get; set; }
        public decimal TotalCost { get; set; }
    }
}
