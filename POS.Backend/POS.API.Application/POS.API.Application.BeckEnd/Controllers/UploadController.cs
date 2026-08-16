using POS.API.Application.BeckEnd.Common;
using POS.API.Application.BeckEnd.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _config;
        private readonly APIResponse _response;

        // 30MB max file size
        private const long MaxFileSizeBytes = 30 * 1024 * 1024;

        public UploadController(IWebHostEnvironment env, IConfiguration config)
        {
            _env = env;
            _config = config;
            _response = new APIResponse();
        }

        [HttpPost("Image")]
        [AllowAnonymous]
        [RequestSizeLimit(31_457_280)] // 30MB
        [RequestFormLimits(MultipartBodyLengthLimit = 31_457_280)]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("No file provided.");
                    return BadRequest(_response);
                }

                if (file.Length > MaxFileSizeBytes)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add($"File too large. Maximum size is 30MB.");
                    return BadRequest(_response);
                }

                // Validate content type
                var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/svg+xml" };
                if (!allowedTypes.Contains(file.ContentType.ToLower()))
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add($"Invalid file type '{file.ContentType}'. Only images are allowed.");
                    return BadRequest(_response);
                }

                // Resolve the uploads folder — robust fallback if WebRootPath is null
                string webRoot = _env.WebRootPath;
                if (string.IsNullOrWhiteSpace(webRoot))
                {
                    webRoot = Path.Combine(_env.ContentRootPath, "wwwroot");
                }

                string uploadsFolder = Path.Combine(webRoot, "images");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                // Generate a unique filename preserving the extension
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                string uniqueFileName = $"{Guid.NewGuid()}{extension}";
                string filePath = Path.Combine(uploadsFolder, uniqueFileName);

                // Save the file with a cancellation token (30s timeout)
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(30));
                using (var fileStream = new FileStream(filePath, FileMode.Create, FileAccess.Write, FileShare.None, 4096, true))
                {
                    await file.CopyToAsync(fileStream, cts.Token);
                }

                // Build the public URL
                var request = HttpContext.Request;
                var baseUrl = $"{request.Scheme}://{request.Host}{request.PathBase}";
                string fileUrl = $"{baseUrl}/images/{uniqueFileName}";

                _response.Result = new { file_url = fileUrl };
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (OperationCanceledException)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.RequestTimeout;
                _response.ErrorMessages.Add("File upload timed out. Please try again with a smaller file.");
                return StatusCode(408, _response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.InternalServerError;
                _response.ErrorMessages.Add($"Upload failed: {ex.Message}");
                return StatusCode(500, _response);
            }
        }

        [HttpPost("Document")]
        [AllowAnonymous]
        [RequestSizeLimit(31_457_280)] // 30MB
        [RequestFormLimits(MultipartBodyLengthLimit = 31_457_280)]
        public async Task<IActionResult> UploadDocument(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("No file provided.");
                    return BadRequest(_response);
                }

                if (file.Length > MaxFileSizeBytes)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add($"File too large. Maximum size is 30MB.");
                    return BadRequest(_response);
                }

                // Validate content type for documents
                var allowedTypes = new[] 
                { 
                    "application/pdf", 
                    "application/msword", 
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
                    "application/vnd.ms-excel", 
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
                    "text/plain",
                    "text/csv"
                };
                
                if (!allowedTypes.Contains(file.ContentType.ToLower()))
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add($"Invalid file type '{file.ContentType}'. Only PDF, Word, Excel, and Text files are allowed.");
                    return BadRequest(_response);
                }

                string webRoot = _env.WebRootPath;
                if (string.IsNullOrWhiteSpace(webRoot))
                {
                    webRoot = Path.Combine(_env.ContentRootPath, "wwwroot");
                }

                string uploadsFolder = Path.Combine(webRoot, "documents");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                string uniqueFileName = $"{Guid.NewGuid()}{extension}";
                string filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(30));
                using (var fileStream = new FileStream(filePath, FileMode.Create, FileAccess.Write, FileShare.None, 4096, true))
                {
                    await file.CopyToAsync(fileStream, cts.Token);
                }

                var request = HttpContext.Request;
                var baseUrl = $"{request.Scheme}://{request.Host}{request.PathBase}";
                string fileUrl = $"{baseUrl}/documents/{uniqueFileName}";

                _response.Result = new { 
                    file_url = fileUrl,
                    original_name = file.FileName 
                };
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (OperationCanceledException)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.RequestTimeout;
                _response.ErrorMessages.Add("File upload timed out. Please try again with a smaller file.");
                return StatusCode(408, _response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.InternalServerError;
                _response.ErrorMessages.Add($"Upload failed: {ex.Message}");
                return StatusCode(500, _response);
            }
        }
    }
}

