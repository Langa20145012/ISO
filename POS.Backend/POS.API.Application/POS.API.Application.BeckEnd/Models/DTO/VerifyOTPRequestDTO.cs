namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class VerifyOTPRequestDTO
    {
        public string Email { get; set; } = string.Empty;
        public string OTP { get; set; } = string.Empty;
    }
}
