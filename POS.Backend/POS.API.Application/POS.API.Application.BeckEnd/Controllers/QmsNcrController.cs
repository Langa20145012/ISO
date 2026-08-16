using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Service;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QmsNcrController : ControllerBase
    {
        private readonly ApplicationdbContext _context;
        private readonly ITenantService _tenantService;
        protected APIResponse _response;

        public QmsNcrController(ApplicationdbContext context, ITenantService tenantService)
        {
            _context = context;
            _tenantService = tenantService;
            this._response = new APIResponse();
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetNcrs()
        {
            var ncrs = await _context.QmsNcrs.OrderByDescending(n => n.DateIssued).ToListAsync();
            _response.Result = ncrs;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetNcr(int id)
        {
            var ncr = await _context.QmsNcrs.FindAsync(id);
            if (ncr == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new System.Collections.Generic.List<string> { "NCR Not Found" }, StatusCode = System.Net.HttpStatusCode.NotFound });
            _response.Result = ncr;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> CreateNcr(QmsNcr ncr)
        {
            // Generate NCR Number based on Date
            var yearMonth = DateTime.UtcNow.ToString("yyMM");
            var count = await _context.QmsNcrs.IgnoreQueryFilters().CountAsync(n => n.CompanyId == _tenantService.CompanyId && n.NcrNumber.StartsWith(yearMonth));
            ncr.NcrNumber = $"{yearMonth}-{count + 1}";
            
            ncr.CompanyId = _tenantService.CompanyId.Value;
            ncr.Token = Guid.NewGuid();
            ncr.Status = "OPEN";
            
            _context.QmsNcrs.Add(ncr);
            await _context.SaveChangesAsync();
            _response.Result = ncr;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.Created;
            return Ok(_response);
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> UpdateNcr(int id, QmsNcr updated)
        {
            var ncr = await _context.QmsNcrs.FindAsync(id);
            if (ncr == null) return NotFound();

            ncr.Type = updated.Type;
            ncr.IssuedTo = updated.IssuedTo;
            ncr.SupplierId = updated.SupplierId;
            ncr.DateIssued = updated.DateIssued;
            ncr.DueDate = updated.DueDate;
            ncr.ProblemSummary = updated.ProblemSummary;
            ncr.DetailedDescription = updated.DetailedDescription;
            ncr.Photos = updated.Photos;
            ncr.Annexures = updated.Annexures;
            ncr.Status = updated.Status;

            await _context.SaveChangesAsync();
            _response.Result = ncr;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteNcr(int id)
        {
            var ncr = await _context.QmsNcrs.FindAsync(id);
            if (ncr == null) return NotFound();

            _context.QmsNcrs.Remove(ncr);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= PUBLIC SUPPLIER ENDPOINTS =======================

        [HttpGet("public/{token}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicNcr(Guid token)
        {
            var ncr = await _context.QmsNcrs.IgnoreQueryFilters().FirstOrDefaultAsync(n => n.Token == token);
            if (ncr == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new System.Collections.Generic.List<string> { "NCR Not Found" }, StatusCode = System.Net.HttpStatusCode.NotFound });
            
            _response.Result = ncr;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpPut("public/{token}")]
        [AllowAnonymous]
        public async Task<IActionResult> SubmitSupplierResponse(Guid token, QmsNcr responseData)
        {
            var ncr = await _context.QmsNcrs.IgnoreQueryFilters().FirstOrDefaultAsync(n => n.Token == token);
            if (ncr == null) return NotFound();

            ncr.RootCause = responseData.RootCause;
            ncr.CorrectiveAction = responseData.CorrectiveAction;
            ncr.PreventativeAction = responseData.PreventativeAction;
            ncr.ResponseDate = DateTime.UtcNow;
            ncr.RecipientSubmitted = true;

            await _context.SaveChangesAsync();
            _response.Result = ncr;
            _response.IsSuccess = true;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }
    }
}
