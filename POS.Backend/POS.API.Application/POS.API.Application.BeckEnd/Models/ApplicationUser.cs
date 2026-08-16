using Microsoft.AspNetCore.Identity;

namespace POS.API.Application.BeckEnd.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string Name { get; set; } = string.Empty;

        public string? OTP { get; set; }
        public DateTime? OTPExpiration { get; set; }

        public Guid? BranchId { get; set; }
        public Branch? Branch { get; set; }

        public bool IsDeactivated { get; set; } = false;
        public string? DeactivatedReason { get; set; }
        public DateTime? DeactivatedDate { get; set; }

        public string? Pin { get; set; }
        
        public bool IsApproved { get; set; } = false;

        public Guid? CompanyId { get; set; }
        public Company? Company { get; set; }
    }
}
