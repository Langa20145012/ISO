namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class ConsultantProfileRequestDTO
    {
        public string UserId { get; set; } = string.Empty;
        public string? IdNumber { get; set; }
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public double? Lat { get; set; }
        public double? Lng { get; set; }
    }

    public class ConsultantProfileResponseDTO
    {
        public string ApplicantId { get; set; } = string.Empty;
        public string? IdNumber { get; set; }
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public double? Lat { get; set; }
        public double? Lng { get; set; }
    }
}
