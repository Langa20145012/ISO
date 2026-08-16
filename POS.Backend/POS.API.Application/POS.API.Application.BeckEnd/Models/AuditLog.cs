using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class AuditLog
    {
        [Key]
        public Guid Id { get; set; }
        
        [Required]
        public string? UserEmail { get; set; }
        
        [Required]
        public string? Action { get; set; }
        
        [Required]
        public string? EntityType { get; set; }
        
        public string? EntityId { get; set; }
        
        public string? UserName { get; set; }
        
        public string? Details { get; set; } // Stored as JSON string
        
        public Guid? BranchId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
