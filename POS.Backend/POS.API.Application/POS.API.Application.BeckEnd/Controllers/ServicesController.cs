using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net;


namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/Services")]
    public class ServicesController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly APIResponse _response;
        private readonly ILogger<ServicesController> _logger;
        private readonly IEmailSender _emailSender;

        public ServicesController(ApplicationdbContext db, ILogger<ServicesController> logger, IEmailSender emailSender)
        {
            _db = db;
            _response = new APIResponse();
            _logger = logger;
            _emailSender = emailSender;
        }

        // GET /api/Services?category=plumbing&isActive=true&standardUserId=xxx&limit=20
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetServices(
            [FromQuery] string? category,
            [FromQuery] bool? isActive,
            [FromQuery] string? standardUserId,
            [FromQuery] string? sort,
            [FromQuery] int limit = 50)
        {
            try
            {
                var query = _db.Services.AsQueryable();

                if (!string.IsNullOrEmpty(category))
                    query = query.Where(s => s.Category.ToLower() == category.ToLower());

                if (isActive.HasValue)
                    query = query.Where(s => s.IsActive == isActive.Value);

                if (!string.IsNullOrEmpty(standardUserId))
                    query = query;

                // Sorting
                query = sort switch
                {
                    "price_asc" => query.OrderBy(s => s.Price),
                    "price_desc" => query.OrderByDescending(s => s.Price),
                    "-created_date" => query.OrderByDescending(s => s.CreatedDate),
                    _ => query.OrderByDescending(s => s.CreatedDate)
                };

                var services = await query.Take(limit).ToListAsync();

                var result = services.Select(s => MapToDTO(s)).ToList();

                _response.Result = result;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching services");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // GET /api/Services/{id}
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetService(string id)
        {
            var service = await _db.Services.FindAsync(id);
            if (service == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Service not found");
                return NotFound(_response);
            }

            _response.Result = MapToDTO(service);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // POST /api/Services
        [AllowAnonymous] // Use AllowAnonymous for ease in testing, adjust based on authentication setup
        [HttpPost]
        public async Task<IActionResult> CreateService([FromBody] ServiceCreateDTO dto)
        {
            if (!ModelState.IsValid)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                foreach (var e in ModelState.Values.SelectMany(v => v.Errors))
                    _response.ErrorMessages.Add(e.ErrorMessage);
                return BadRequest(_response);
            }

            var service = new POS.API.Application.BeckEnd.Models.Service
            {
                Title = dto.Title,
                Description = dto.Description,
                Price = dto.Price,
                PricingType = dto.PricingType,
                Category = dto.Category,
                ImageUrl = dto.ImageUrl,
                ServiceArea = dto.ServiceArea,

                StandardUserName = dto.StandardUserName,
                IsActive = dto.IsActive,
                CreatedDate = DateTime.UtcNow
            };

            _db.Services.Add(service);
            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(service);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            return StatusCode(201, _response);
        }

        // PUT /api/Services/{id}
        [AllowAnonymous]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateService(string id, [FromBody] ServiceUpdateDTO dto)
        {
            var service = await _db.Services.FindAsync(id);
            if (service == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Service not found");
                return NotFound(_response);
            }

            if (dto.Title != null) service.Title = dto.Title;
            if (dto.Description != null) service.Description = dto.Description;
            if (dto.Price.HasValue) service.Price = dto.Price.Value;
            if (dto.PricingType != null) service.PricingType = dto.PricingType;
            if (dto.Category != null) service.Category = dto.Category;
            if (dto.ImageUrl != null) service.ImageUrl = dto.ImageUrl;
            if (dto.ServiceArea != null) service.ServiceArea = dto.ServiceArea;
            if (dto.IsActive.HasValue) service.IsActive = dto.IsActive.Value;
            service.UpdatedDate = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(service);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // DELETE /api/Services/{id}
        [AllowAnonymous]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteService(string id)
        {
            var service = await _db.Services.FindAsync(id);
            if (service == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Service not found");
                return NotFound(_response);
            }

            _db.Services.Remove(service);
            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = "Service deleted successfully";
            return Ok(_response);
        }

        // POST /api/Services/Requests
        [AllowAnonymous]
        [HttpPost("Requests")]
        public async Task<IActionResult> CreateServiceRequest([FromBody] ServiceRequestCreateDTO dto)
        {
            if (!ModelState.IsValid)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                foreach (var e in ModelState.Values.SelectMany(v => v.Errors))
                    _response.ErrorMessages.Add(e.ErrorMessage);
                return BadRequest(_response);
            }

            var request = new ServiceRequest
            {
                ServiceId = dto.ServiceId,

                ConsultantId = string.IsNullOrEmpty(dto.ConsultantId) ? "Consultant123" : dto.ConsultantId,
                ScheduledDate = dto.ScheduledDate,
                Notes = dto.Notes,
                Status = "Pending",
                CreatedDate = DateTime.UtcNow
            };

            _db.ServiceRequests.Add(request);
            await _db.SaveChangesAsync();

            // Send notification to the standardUser (email and SMS)
            try
            {
                var standardUser = await _db.Users.FindAsync(dto.StandardUserId);
                if (standardUser != null)
                {
                    var consultantId = string.IsNullOrEmpty(dto.ConsultantId) ? "Consultant123" : dto.ConsultantId;
                    var client = await _db.Users.FindAsync(consultantId);
                    var consultantName = client?.Name ?? "A Customer";
                    var consultantPhone = client?.PhoneNumber ?? "Not provided";

                    var service = await _db.Services.FindAsync(dto.ServiceId);
                    var serviceTitle = service?.Title ?? "Service Job";

                    // Send Email to StandardUser
                    if (!string.IsNullOrEmpty(standardUser.Email))
                    {
                        var emailBody =
                            $"Hello {standardUser.Name},\n\n" +
                            $"Good news! A new service request has been booked for your service '{serviceTitle}'.\n\n" +
                            $"Details of the booking:\n" +
                            $"- Customer Name: {consultantName}\n" +
                            $"- Contact Number: {consultantPhone}\n" +
                            $"- Preferred Date: {(dto.ScheduledDate.HasValue ? dto.ScheduledDate.Value.ToString("yyyy-MM-dd") : "Flexible")}\n" +
                            $"- Additional Notes: {dto.Notes}\n\n" +
                            $"Please log in to your dashboard to review this request and submit a quote.\n\n" +
                            $"Best Regards,\n" +
                            $"POS Team";

                        await _emailSender.SendEmailAsync(standardUser.Email, $"New Service Booking: {serviceTitle}", emailBody);
                    }

                    // Send SMS to StandardUser
                    if (!string.IsNullOrEmpty(standardUser.PhoneNumber))
                    {
                        using var scope = HttpContext.RequestServices.CreateScope();
                        var communicationService = scope.ServiceProvider.GetRequiredService<ICommunicationDetailService>();

                        var smsRequest = new SMSRequest
                        {
                            PhoneNumber = standardUser.PhoneNumber,
                            Message = $"Hello {standardUser.Name}, you have a new booking request for '{serviceTitle}' from {consultantName}. Preferred date: {(dto.ScheduledDate.HasValue ? dto.ScheduledDate.Value.ToString("yyyy-MM-dd") : "Flexible")}. Please check your dashboard."
                        };

                        await communicationService.SendAsync("/api/Communication/SendSMS", smsRequest);
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to send new service request notifications to standardUser.");
            }

            _response.Result = request;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            return StatusCode(201, _response);
        }

        // GET /api/Services/Requests?consultantId=xxx&standardUserId=xxx
        [AllowAnonymous]
        [HttpGet("Requests")]
        public async Task<IActionResult> GetServiceRequests(
            [FromQuery] string? consultantId,
            [FromQuery] string? standardUserId)
        {
            try
            {
                var query = _db.ServiceRequests.AsQueryable();

                if (!string.IsNullOrEmpty(consultantId))
                    query = query.Where(r => r.ConsultantId == consultantId);

                if (!string.IsNullOrEmpty(standardUserId))
                    query = query;

                var requests = await query.OrderByDescending(r => r.CreatedDate).ToListAsync();

                var result = new List<object>();
                foreach (var req in requests)
                {
                    var service = await _db.Services.FindAsync(req.ServiceId);
                    result.Add(new
                    {
                        req.Id,
                        req.ServiceId,
                        req.ConsultantId,
                        req.StandardUserId,
                        req.Status,
                        req.ScheduledDate,
                        req.Notes,
                        req.AgreedPrice,
                        req.CreatedDate,
                        ServiceTitle = service?.Title ?? "Unknown Service",
                        ServiceCategory = service?.Category ?? "other",
                        ServiceImageUrl = service?.ImageUrl ?? "",
                        StandardUserName = service?.StandardUserName ?? "StandardUser",
                        HasPendingCompletionCode = !string.IsNullOrEmpty(req.CompletionConfirmationCode)
                            && (req.CompletionCodeExpiration == null || req.CompletionCodeExpiration > DateTime.UtcNow),
                        req.Rating,
                        req.ReviewComment
                    });
                }

                _response.Result = result;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching service requests");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // PUT /api/Services/Requests/{id}/status
        [AllowAnonymous]
        [HttpPut("Requests/{id}/status")]
        public async Task<IActionResult> UpdateServiceRequestStatus(string id, [FromBody] ServiceRequestStatusUpdateDTO dto)
        {
            try
            {
                var request = await _db.ServiceRequests.FindAsync(id);
                if (request == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("Request not found");
                    return NotFound(_response);
                }

                request.Status = dto.Status;
                request.UpdatedDate = DateTime.UtcNow;

                await _db.SaveChangesAsync();

                _response.Result = request;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating service request status");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // POST /api/Services/Requests/{id}/initiate-completion
        [AllowAnonymous]
        [HttpPost("Requests/{id}/initiate-completion")]
        public async Task<IActionResult> InitiateCompletion(string id)
        {
            try
            {
                var request = await _db.ServiceRequests.FindAsync(id);
                if (request == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("Request not found");
                    return NotFound(_response);
                }

                if (request.Status == "Completed" || request.Status == "Rejected")
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add($"Request is already {request.Status}.");
                    return BadRequest(_response);
                }

                // Generate a 6-digit numeric code
                var rng = new Random();
                var code = rng.Next(100000, 999999).ToString();

                request.CompletionConfirmationCode = code;
                request.CompletionCodeExpiration = DateTime.UtcNow.AddMinutes(30);
                request.UpdatedDate = DateTime.UtcNow;
                await _db.SaveChangesAsync();

                // Find client to get their email/name
                var client = await _db.Users.FindAsync(request.ConsultantId);
                var consultantEmail = client?.Email ?? "client@pos.co.za";
                var consultantName = client?.Name ?? "Customer";

                // Send code via the SMTP email sender
                try
                {
                    var service = await _db.Services.FindAsync(request.ServiceId);
                    var serviceTitle = service?.Title ?? "Service Job";

                    var emailBody =
                        $"Hello {consultantName},\n\n" +
                        $"The service provider has marked the service '{serviceTitle}' as completed!\n\n" +
                        $"Please share the following confirmation OTP code with them to confirm the job completion:\n\n" +
                        $"ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒâ€šÃ‚Â Service Completion OTP: {code}\n\n" +
                        $"This code expires in 30 minutes.\n\n" +
                        $"Service Request: #{request.Id[..Math.Min(8, request.Id.Length)]}\n" +
                        $"Price: R{(request.AgreedPrice.HasValue ? request.AgreedPrice.Value.ToString("N2") : "Quote Pending")}\n\n" +
                        "If you did not request this, please contact support immediately.\n\n" +
                        "Best Regards,\nPOS Team";

                    await _emailSender.SendEmailAsync(consultantEmail, $"Service Completion OTP - Request #{request.Id[..Math.Min(8, request.Id.Length)]}", emailBody);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Failed to send service completion email to {Email} via SMTP.", consultantEmail);
                }

                _response.Result = new { requestId = request.Id, message = $"Confirmation code generated and sent to {consultantEmail}" };
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error initiating service completion");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // POST /api/Services/Requests/{id}/confirm-completion
        [AllowAnonymous]
        [HttpPost("Requests/{id}/confirm-completion")]
        public async Task<IActionResult> ConfirmCompletion(string id, [FromBody] ConfirmServiceCompletionRequestDTO dto)
        {
            try
            {
                var request = await _db.ServiceRequests.FindAsync(id);
                if (request == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("Request not found");
                    return NotFound(_response);
                }

                if (request.Status == "Completed")
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("Service request is already completed.");
                    return BadRequest(_response);
                }

                if (string.IsNullOrEmpty(request.CompletionConfirmationCode))
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("No completion code has been generated for this request. Please initiate completion first.");
                    return BadRequest(_response);
                }

                if (request.CompletionCodeExpiration.HasValue && request.CompletionCodeExpiration.Value < DateTime.UtcNow)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("The completion confirmation code has expired. Please generate a new one.");
                    return BadRequest(_response);
                }

                if (request.CompletionConfirmationCode != dto.Code?.Trim())
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("Invalid confirmation code. Please check the code and try again.");
                    return BadRequest(_response);
                }

                // Code matches ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â mark as completed and clear code
                request.Status = "Completed";
                request.CompletionConfirmationCode = null;
                request.CompletionCodeExpiration = null;
                request.UpdatedDate = DateTime.UtcNow;
                await _db.SaveChangesAsync();

                _response.Result = request;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error confirming service completion");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // PUT /api/Services/Requests/{id}/rate
        [AllowAnonymous]
        [HttpPut("Requests/{id}/rate")]
        public async Task<IActionResult> RateServiceRequest(string id, [FromBody] RateServiceRequestDTO dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    foreach (var e in ModelState.Values.SelectMany(v => v.Errors))
                        _response.ErrorMessages.Add(e.ErrorMessage);
                    return BadRequest(_response);
                }

                var request = await _db.ServiceRequests.FindAsync(id);
                if (request == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("Request not found");
                    return NotFound(_response);
                }

                if (request.Status != "Completed")
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("Only completed service requests can be rated.");
                    return BadRequest(_response);
                }

                request.Rating = dto.Rating;
                request.ReviewComment = dto.ReviewComment;
                request.UpdatedDate = DateTime.UtcNow;
                await _db.SaveChangesAsync();

                _response.Result = request;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error rating service request");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        private static ServiceResponseDTO MapToDTO(POS.API.Application.BeckEnd.Models.Service s) => new()
        {
            Id = s.Id,
            Title = s.Title,
            Description = s.Description,
            Price = s.Price,
            PricingType = s.PricingType,
            Category = s.Category,
            ImageUrl = s.ImageUrl,
            ServiceArea = s.ServiceArea,

            StandardUserName = s.StandardUserName,
            IsActive = s.IsActive,
            CreatedDate = s.CreatedDate,
            UpdatedDate = s.UpdatedDate
        };
    }
}

