using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class ChatMessage
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        public string SenderName { get; set; } = string.Empty;
        
        [Required]
        public string SessionId { get; set; } = string.Empty;
        
        [Required]
        public string MessageText { get; set; } = string.Empty;
        
        public bool IsFromAdmin { get; set; } = false;
        
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        
        public bool IsRead { get; set; } = false;

        // New fields for branch and assignment
        public string? BranchId { get; set; }
        public string? AdminId { get; set; }
    }
}
