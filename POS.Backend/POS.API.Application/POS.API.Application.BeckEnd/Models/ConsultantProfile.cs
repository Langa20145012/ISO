using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class ConsultantProfile
    {
        [Key]
        public Guid ConsultantProfileId { get; set; }

        // FK to the applicant (ApplicationUser)
        [Required]
        public string ApplicantId { get; set; } = string.Empty;
        [ForeignKey(nameof(ApplicantId))]
        public ApplicationUser Applicant { get; set; } = null!;

        // Personal details
        public string? IdNumber { get; set; }

        // Delivery address
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public double? Lat { get; set; }
        public double? Lng { get; set; }
    }
}
