using POS.API.Application.BeckEnd.Common;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class QmsDocumentController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly APIResponse _response;

        public QmsDocumentController(ApplicationdbContext db)
        {
            _db = db;
            _response = new APIResponse();
        }

        [HttpGet]
        public async Task<ActionResult<APIResponse>> GetDocuments([FromQuery] string applicantId)
        {
            try
            {
                if (string.IsNullOrEmpty(applicantId))
                {
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("applicantId is required.");
                    return BadRequest(_response);
                }

                var documents = await _db.QmsDocuments
                    .Where(d => d.ApplicantId == applicantId)
                    .OrderByDescending(d => d.UploadedDate)
                    .ToListAsync();

                _response.Result = documents;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages = new List<string> { ex.Message };
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        [HttpPost]
        public async Task<ActionResult<APIResponse>> CreateDocument([FromBody] QmsDocument doc)
        {
            try
            {
                if (string.IsNullOrEmpty(doc.ApplicantId) || string.IsNullOrEmpty(doc.FileName) || string.IsNullOrEmpty(doc.DocumentUrl))
                {
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("ApplicantId, FileName, and DocumentUrl are required.");
                    return BadRequest(_response);
                }

                doc.Id = Guid.NewGuid();
                doc.UploadedDate = DateTime.UtcNow;

                _db.QmsDocuments.Add(doc);
                await _db.SaveChangesAsync();

                _response.Result = doc;
                _response.StatusCode = HttpStatusCode.Created;
                return CreatedAtAction(nameof(GetDocuments), new { applicantId = doc.ApplicantId }, _response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages = new List<string> { ex.Message };
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        [HttpDelete("{id:guid}")]
        public async Task<ActionResult<APIResponse>> DeleteDocument(Guid id)
        {
            try
            {
                var doc = await _db.QmsDocuments.FirstOrDefaultAsync(d => d.Id == id);
                if (doc == null)
                {
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("Document not found.");
                    return NotFound(_response);
                }

                _db.QmsDocuments.Remove(doc);
                await _db.SaveChangesAsync();

                _response.StatusCode = HttpStatusCode.NoContent;
                _response.IsSuccess = true;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages = new List<string> { ex.Message };
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }
    }
}

