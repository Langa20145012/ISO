
using POS.API.Application.BeckEnd.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace POS.API.Application.BeckEnd.Common
{
    public class JwtTokenGenerator : POS.API.Application.BeckEnd.Common.IJwtTokenGenerator
    {
        private readonly IConfiguration _configuration;
        public JwtTokenGenerator(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateToken(ApplicationUser applicationUser, IEnumerable<string> roles)
        {
            var tokenHandler = new JwtSecurityTokenHandler();

            var secret = "UMABONA INTO ACABANGE UKUTHI OMUNYE UMUNT AYIMUFANELE";
            var key = Encoding.UTF8.GetBytes(secret);

            var claimList = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Email,applicationUser.Email!),
                new Claim(JwtRegisteredClaimNames.Sub,applicationUser.Id),
                new Claim("unique_name",applicationUser.UserName!),
                new Claim(JwtRegisteredClaimNames.Name, applicationUser.Name ?? string.Empty)
            };

            if (applicationUser.BranchId.HasValue)
            {
                claimList.Add(new Claim("branchId", applicationUser.BranchId.Value.ToString()));
            }

            if (applicationUser.CompanyId.HasValue)
            {
                claimList.Add(new Claim("CompanyId", applicationUser.CompanyId.Value.ToString()));
            }

            claimList.AddRange(roles.Select(role => new Claim("role", role)));

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claimList),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}
