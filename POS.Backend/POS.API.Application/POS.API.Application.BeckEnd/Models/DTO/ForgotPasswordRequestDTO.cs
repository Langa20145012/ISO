using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class ForgotPasswordRequestDTO
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
    }
}
