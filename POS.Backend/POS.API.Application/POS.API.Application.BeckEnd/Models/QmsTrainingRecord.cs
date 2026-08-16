using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsTrainingRecord : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        [ForeignKey("EmployeeId")]
        public QmsEmployee Employee { get; set; }
        public string EmployeeName { get; set; }
        public string TrainingTitle { get; set; }
        public string Provider { get; set; }
        public string Status { get; set; } // e.g., Planned, Completed
        public string CompletionDate { get; set; }
        public string ExpiryDate { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public Guid CompanyId { get; set; }
    }
}
