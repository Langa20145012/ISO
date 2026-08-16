using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class UserDetailsDTO
    {
        
        public string Email { get; set; } = string.Empty;        
        public string UserId { get; set; } = string.Empty;        
        public string Name { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public double Amount { get; set; }
        public double Interest { get; set; }
    }

    public class UserDetailsLoanHeaderDTO
    {
        [Key]
        public int LoanHeaderId { get; set; }
        [Required]
        public string Description { get; set; } = string.Empty;
        [Required]
        public DateTime CapturedDate { get; set; } = DateTime.Now;
        public string ApplicationUserId { get; set; } = string.Empty;
        public double TotalAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public double TotalItem { get; set; }
        public string Email { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public List<LoanDetails> LoanDetails { get; set; } = new();
        public List<InvoiceHeader> InvoiceHeaders { get; set; } = new();
    }

    public class InvoiceHeader
    {
        [Key]
        public int InvoiceHeaderId { get; set; }
        public int LoanHeaderId { get; set; }
        [Required]
        public string Description { get; set; } = string.Empty;
        [Required]
        public DateTime CapturedDate { get; set; } = DateTime.Now;
        public string ApplicationUserId { get; set; } = string.Empty;
        public double TotalAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public double TotalItem { get; set; }
        public List<InvoiceItems> InvoiceItems { get; set; } = new();
    }

    public class InvoiceItems
    {
        [Key]
        public int InvoiceItemsId { get; set; }
        public int LoanDetailId { get; set; }
        [Required]
        public int InvoiceHeaderId { get; set; }
        public string? ItemNumber { get; set; }
        [Required]
        public int Quantity { get; set; }
        [Required]
        public double Price { get; set; }
        [Required]
        public double VAT { get; set; } = 0;
        public double Total { get; set; }
        public DateTime EndDate { get; set; }
        public DateTime CapturedDate { get; set; }
        [Required]
        public string Notes { get; set; } = string.Empty;
    }

    public class LoanHeader
    {
        [Key]
        public int LoanHeaderId { get; set; }
        [Required]
        public string Description { get; set; } = string.Empty;
        [Required]       
        public DateTime CapturedDate { get; set; } = DateTime.Now;
        public string ApplicationUserId { get; set; } = string.Empty;
        public double TotalAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public double TotalItem { get; set; }
        public List<LoanDetails> LoanDetails { get; set; } = new();
    }
    public class LoanDetails
    {
        [Key]
        public int LoanDetailId { get; set; }
        [Required]
        public int LoanHeaderId { get; set; }
        public string? ItemNumber { get; set; }
        [Required]
        public int Quantity { get; set; }
        public double VAT { get; set; } = 0;
        [Required]
        public double Total { get; set; }
        [Required]
        public double Price { get; set; }               
        public DateTime EndDate { get; set; }
        public DateTime CapturedDate { get; set; }
        [Required]
        public string Notes { get; set; } = string.Empty;
    }
}
