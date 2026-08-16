using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class DeliveryProfile
    {
        [Key]
        public Guid DeliveryProfileId { get; set; }

        // FK to the applicant (ApplicationUser)
        [Required]
        public string ApplicantId { get; set; } = string.Empty;
        [ForeignKey(nameof(ApplicantId))]
        public ApplicationUser Applicant { get; set; } = null!;

        // Vehicle type: Bike | Car | Truck | PrivateCar
        public string? VehicleType { get; set; }

        // Vehicle details
        public string? RegistrationNumber { get; set; }
        public string? VinNumber { get; set; }
        public DateTime? DiscExpiryDate { get; set; }

        // Driver details
        public string? LicenceNumber { get; set; }
    }
}
