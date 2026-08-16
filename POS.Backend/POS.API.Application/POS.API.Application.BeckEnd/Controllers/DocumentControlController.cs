using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Common;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using System.Net;

namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/DocumentControl")]
    public class DocumentControlController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly APIResponse _response;

        public DocumentControlController(ApplicationdbContext db)
        {
            _db = db;
            _response = new APIResponse();
        }

        /// <summary>GET /api/DocumentControl?applicantId=...</summary>
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetProcedures([FromQuery] string applicantId)
        {
            if (string.IsNullOrEmpty(applicantId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("applicantId is required.");
                return BadRequest(_response);
            }

            var procedures = await _db.DocumentProcedures
                .Where(p => p.ApplicantId == applicantId)
                .OrderBy(p => p.ProcedureNo)
                .Select(p => new
                {
                    id = p.Id,
                    procedureNo = p.ProcedureNo,
                    title = p.Title,
                    isoClause = p.IsoClause,
                    revisionNo = p.RevisionNo,
                    revisionDate = p.RevisionDate,
                    nextReviewDate = p.NextReviewDate,
                    status = p.Status,
                    author = p.Author,
                    approver = p.Approver,
                    content = p.Content,
                    createdDate = p.CreatedDate
                })
                .ToListAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = procedures;
            return Ok(_response);
        }

        /// <summary>GET /api/DocumentControl/{id}</summary>
        [HttpGet("{id:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProcedure(Guid id)
        {
            var p = await _db.DocumentProcedures.FindAsync(id);
            if (p == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Procedure not found.");
                return NotFound(_response);
            }

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new
            {
                id = p.Id,
                procedureNo = p.ProcedureNo,
                title = p.Title,
                isoClause = p.IsoClause,
                revisionNo = p.RevisionNo,
                revisionDate = p.RevisionDate,
                nextReviewDate = p.NextReviewDate,
                status = p.Status,
                author = p.Author,
                approver = p.Approver,
                content = p.Content,
                createdDate = p.CreatedDate
            };
            return Ok(_response);
        }

        /// <summary>POST /api/DocumentControl</summary>
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> CreateProcedure([FromBody] DocumentProcedureRequest model)
        {
            if (model == null || string.IsNullOrEmpty(model.ApplicantId) || string.IsNullOrEmpty(model.Title))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("ApplicantId and Title are required.");
                return BadRequest(_response);
            }

            var procedure = new DocumentProcedure
            {
                Id = Guid.NewGuid(),
                ApplicantId = model.ApplicantId,
                ProcedureNo = model.ProcedureNo ?? $"PRO-{DateTime.UtcNow:yyyyMMddHHmmss}",
                Title = model.Title,
                IsoClause = model.IsoClause ?? string.Empty,
                RevisionNo = model.RevisionNo ?? "0",
                RevisionDate = model.RevisionDate,
                NextReviewDate = model.NextReviewDate,
                Status = model.Status ?? "draft",
                Author = model.Author,
                Approver = model.Approver,
                Content = model.Content,
                CreatedDate = DateTime.UtcNow
            };

            _db.DocumentProcedures.Add(procedure);
            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            _response.Result = new { id = procedure.Id, procedureNo = procedure.ProcedureNo };
            return StatusCode(201, _response);
        }

        /// <summary>PUT /api/DocumentControl/{id}</summary>
        [HttpPut("{id:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> UpdateProcedure(Guid id, [FromBody] DocumentProcedureRequest model)
        {
            var procedure = await _db.DocumentProcedures.FindAsync(id);
            if (procedure == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Procedure not found.");
                return NotFound(_response);
            }

            if (!string.IsNullOrEmpty(model.ProcedureNo)) procedure.ProcedureNo = model.ProcedureNo;
            if (!string.IsNullOrEmpty(model.Title)) procedure.Title = model.Title;
            if (!string.IsNullOrEmpty(model.IsoClause)) procedure.IsoClause = model.IsoClause;
            if (!string.IsNullOrEmpty(model.RevisionNo)) procedure.RevisionNo = model.RevisionNo;
            if (model.RevisionDate.HasValue) procedure.RevisionDate = model.RevisionDate;
            if (model.NextReviewDate.HasValue) procedure.NextReviewDate = model.NextReviewDate;
            if (!string.IsNullOrEmpty(model.Status)) procedure.Status = model.Status;
            if (model.Author != null) procedure.Author = model.Author;
            if (model.Approver != null) procedure.Approver = model.Approver;
            if (model.Content != null) procedure.Content = model.Content;

            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new { id = procedure.Id };
            return Ok(_response);
        }

        /// <summary>DELETE /api/DocumentControl/{id}</summary>
        [HttpDelete("{id:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> DeleteProcedure(Guid id)
        {
            var procedure = await _db.DocumentProcedures.FindAsync(id);
            if (procedure == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Procedure not found.");
                return NotFound(_response);
            }

            _db.DocumentProcedures.Remove(procedure);
            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new { deleted = true };
            return Ok(_response);
        }
    }

    public class DocumentProcedureRequest
    {
        public string? ApplicantId { get; set; }
        public string? ProcedureNo { get; set; }
        public string? Title { get; set; }
        public string? IsoClause { get; set; }
        public string? RevisionNo { get; set; }
        public DateTime? RevisionDate { get; set; }
        public DateTime? NextReviewDate { get; set; }
        public string? Status { get; set; }
        public string? Author { get; set; }
        public string? Approver { get; set; }
        public string? Content { get; set; }
    }
}

