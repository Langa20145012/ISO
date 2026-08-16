using Microsoft.AspNetCore.Http;
using System;
using System.Security.Claims;

namespace POS.API.Application.BeckEnd.Service
{
    public interface ITenantService
    {
        Guid? CompanyId { get; }
        bool IsSuperAdmin { get; }
    }

    public class TenantService : ITenantService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public TenantService(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public Guid? CompanyId
        {
            get
            {
                var httpContext = _httpContextAccessor.HttpContext;
                if (httpContext == null) return null;

                var user = httpContext.User;
                if (user == null) return null;

                if (user.IsInRole("SuperAdmin"))
                {
                    var headerCompanyId = httpContext.Request.Headers["X-Company-Id"].ToString();
                    if (!string.IsNullOrEmpty(headerCompanyId) && Guid.TryParse(headerCompanyId, out var overrideCompanyId))
                    {
                        return overrideCompanyId;
                    }
                }

                var companyIdClaim = user.FindFirst("CompanyId")?.Value;
                if (Guid.TryParse(companyIdClaim, out var companyId))
                {
                    return companyId;
                }

                return null;
            }
        }

        public bool IsSuperAdmin
        {
            get
            {
                var user = _httpContextAccessor.HttpContext?.User;
                return user?.IsInRole("SuperAdmin") ?? false;
            }
        }
    }
}
