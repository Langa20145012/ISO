using System;
using System.ComponentModel.DataAnnotations;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsEmployee : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        public string FullName { get; set; }
        public string EmployeeNumber { get; set; }
        public string Position { get; set; }
        public string Department { get; set; }
        public string ReportingTo { get; set; } // E.g., Position title or Employee ID reference
        public string Email { get; set; }
        public string Phone { get; set; }
        public string HireDate { get; set; }
        public string Status { get; set; }
        public int HierarchyLevel { get; set; } // 1 = Top
        public string Skills { get; set; } // Comma-separated
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public Guid CompanyId { get; set; }
    }
}
