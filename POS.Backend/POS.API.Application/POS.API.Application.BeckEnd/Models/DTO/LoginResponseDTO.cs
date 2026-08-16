namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class LoginResponseDTO
    {
        public string Id { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public string Role { get; set; }= string.Empty;
        public string Name { get; set; } = string.Empty;
        public bool IsOTPRequired { get; set; }
        public string? BranchId { get; set; }
        public string? BranchName { get; set; }
        public Guid? CompanyId { get; set; }
    }
}
