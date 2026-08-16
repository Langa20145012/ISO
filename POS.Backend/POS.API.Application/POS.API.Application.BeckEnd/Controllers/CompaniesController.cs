using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using System.Net;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CompaniesController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        protected APIResponse _response;

        public CompaniesController(ApplicationdbContext db)
        {
            _db = db;
            _response = new APIResponse();
        }

        [HttpGet]
        [Authorize(Roles = "SuperAdmin")]
        public async Task<IActionResult> GetCompanies()
        {
            var companies = await _db.Companies.OrderByDescending(c => c.CreatedAt).ToListAsync();
            _response.Result = companies;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetCompany(Guid id)
        {
            if (!User.IsInRole("SuperAdmin"))
            {
                var userCompanyId = User.FindFirst("CompanyId")?.Value;
                if (userCompanyId != id.ToString())
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.Forbidden;
                    _response.ErrorMessages.Add("Forbidden");
                    return StatusCode(403, _response);
                }
            }
            var company = await _db.Companies.FindAsync(id);
            if (company == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Company not found");
                return NotFound(_response);
            }

            _response.Result = company;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        public class CompanyCreateDto
        {
            public string Name { get; set; }
            public string? RegistrationNumber { get; set; }
            public string? Location { get; set; }
        }

        [HttpPost]
        [Authorize(Roles = "SuperAdmin")]
        public async Task<IActionResult> CreateCompany([FromBody] CompanyCreateDto dto)
        {
            var company = new Company
            {
                Name = dto.Name,
                RegistrationNumber = dto.RegistrationNumber,
                Location = dto.Location
            };

            _db.Companies.Add(company);
            await _db.SaveChangesAsync();

            _response.Result = company;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            return StatusCode(201, _response);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "SuperAdmin")]
        public async Task<IActionResult> UpdateCompany(Guid id, [FromBody] CompanyCreateDto dto)
        {
            var company = await _db.Companies.FindAsync(id);
            if (company == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Company not found");
                return NotFound(_response);
            }

            company.Name = dto.Name;
            company.RegistrationNumber = dto.RegistrationNumber;
            company.Location = dto.Location;

            await _db.SaveChangesAsync();

            _response.Result = company;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "SuperAdmin")]
        public async Task<IActionResult> DeleteCompany(Guid id)
        {
            var company = await _db.Companies.FindAsync(id);
            if (company == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Company not found");
                return NotFound(_response);
            }

            _db.Companies.Remove(company);
            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }
    }
}
