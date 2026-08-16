namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class UpdatePinRequestDTO
    {
        public string UserId { get; set; } = string.Empty;
        public string Pin { get; set; } = string.Empty;
    }
}
