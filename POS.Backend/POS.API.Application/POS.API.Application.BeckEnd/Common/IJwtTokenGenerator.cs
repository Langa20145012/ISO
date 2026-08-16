

using POS.API.Application.BeckEnd.Models;

namespace POS.API.Application.BeckEnd.Common
{
    public interface IJwtTokenGenerator
    {
        string GenerateToken(ApplicationUser applicationUser, IEnumerable<string> roles);
    }
}
