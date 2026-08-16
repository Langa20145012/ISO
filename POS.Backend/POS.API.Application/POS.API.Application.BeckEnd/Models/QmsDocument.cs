using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsDocument : IMustHaveCompany
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        [Required]
        public string ApplicantId { get; set; } = string.Empty;
        [ForeignKey(nameof(ApplicantId))]
        public ApplicationUser? Applicant { get; set; }
        [Required]
        [MaxLength(260)]
        public string FileName { get; set; } = string.Empty;
        [Required]
        [MaxLength(500)]
        public string DocumentUrl { get; set; } = string.Empty;
        public DateTime UploadedDate { get; set; } = DateTime.UtcNow;
        public Guid CompanyId { get; set; }
    }
}
