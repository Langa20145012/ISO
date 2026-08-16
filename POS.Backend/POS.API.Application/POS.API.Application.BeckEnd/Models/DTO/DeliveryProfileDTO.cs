namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class DeliveryProfileRequestDTO
    {
        public string UserId { get; set; } = string.Empty;
        public string? VehicleType { get; set; }
        public string? RegistrationNumber { get; set; }
        public string? VinNumber { get; set; }
        public DateTime? DiscExpiryDate { get; set; }
        public string? LicenceNumber { get; set; }
    }

    public class DeliveryProfileResponseDTO
    {
        public string ApplicantId { get; set; } = string.Empty;
        public string? VehicleType { get; set; }
        public string? RegistrationNumber { get; set; }
        public string? VinNumber { get; set; }
        public DateTime? DiscExpiryDate { get; set; }
        public string? LicenceNumber { get; set; }
    }
}
