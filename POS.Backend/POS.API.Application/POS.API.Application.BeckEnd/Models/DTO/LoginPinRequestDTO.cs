namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class LoginPinRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string Pin { get; set; } = string.Empty;
    }
}
