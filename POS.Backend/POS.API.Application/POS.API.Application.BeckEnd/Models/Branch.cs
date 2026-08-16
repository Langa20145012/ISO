using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class Branch
    {
        [Key]
        public Guid BranchId { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Location { get; set; }

        // Navigation properties
        public ICollection<ApplicationUser> Users { get; set; } = new List<ApplicationUser>();
    }
}
