using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace POS.API.Application.BeckEnd.Models
{
    public class DocumentProcedure : IMustHaveCompany
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        [Required]
        public string ApplicantId { get; set; } = string.Empty;
        [ForeignKey(nameof(ApplicantId))]
        public ApplicationUser? Applicant { get; set; }
        [Required]
        [MaxLength(100)]
        public string ProcedureNo { get; set; } = string.Empty;
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;
        [MaxLength(50)]
        public string IsoClause { get; set; } = string.Empty;
        [MaxLength(20)]
        public string RevisionNo { get; set; } = "0";
        public DateTime? RevisionDate { get; set; }
        public DateTime? NextReviewDate { get; set; }
        [MaxLength(50)]
        public string Status { get; set; } = "draft"; // draft, review, approved
        [MaxLength(100)]
        public string? Author { get; set; }
        [MaxLength(100)]
        public string? Approver { get; set; }
        public string? Content { get; set; }
        public string? DocumentUrl { get; set; }
        public string? OriginalFileName { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public Guid CompanyId { get; set; }
    }
}
