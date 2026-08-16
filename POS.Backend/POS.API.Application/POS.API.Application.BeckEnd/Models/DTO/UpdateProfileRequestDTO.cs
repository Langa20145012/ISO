namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class UpdateProfileRequestDTO
    {
        public string UserId { get; set; } = string.Empty;
        public string? Name { get; set; }
        public string? ShopName { get; set; }
        public string? LocationJson { get; set; } // Legacy — kept for backward compat
        public bool IsStandardUser { get; set; }

        // Core Profile
        public string? Tagline { get; set; }
        public string? About { get; set; }
        public string? LogoUrl { get; set; }
        public string? BannerUrl { get; set; }

        // Location
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public double? Lat { get; set; }
        public double? Lng { get; set; }

        // Social & Links
        public string? Website { get; set; }
        public string? Linkedin { get; set; }
        public string? Facebook { get; set; }
        public string? Instagram { get; set; }
        public string? Twitter { get; set; }
        public string? OtherLinks { get; set; }

        // QMS Roles
        public string? PurchasingRole { get; set; }
        public string? SupplierRole { get; set; }
        public string? HrRole { get; set; }
        public string? TrainingRole { get; set; }
        public string? ReleaseApproverRole { get; set; }
        public string? SalesRole { get; set; }
        public string? TendersRole { get; set; }
        public string? FinanceRole { get; set; }
        public string? TopExecutiveTitle { get; set; }

        // Company Details
        public string? CompanyDo { get; set; }
        public string? MainProducts { get; set; }
        public string? Industry { get; set; }
        public string? EmployeeCount { get; set; }
    }
}
