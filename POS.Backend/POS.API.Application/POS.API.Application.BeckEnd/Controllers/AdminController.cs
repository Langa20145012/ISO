using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Utility;
using System.ComponentModel.DataAnnotations;
using System.Net;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using POS.API.Application.BeckEnd.Service;

namespace POS.API.Application.BeckEnd.Controllers
{
    public class CreateUserRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = string.Empty;
    }

    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = SD.Role_SuperAdmin + "," + SD.Role_Admin)]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IEmailSender _emailSender;
        private readonly ITenantService _tenantService;
        private APIResponse _response;

        public AdminController(ApplicationdbContext db, UserManager<ApplicationUser> userManager, IEmailSender emailSender, ITenantService tenantService)
        {
            _db = db;
            _userManager = userManager;
            _emailSender = emailSender;
            _tenantService = tenantService;
            _response = new APIResponse();
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            try
            {
                var query = _userManager.Users.AsQueryable();
                if (_tenantService.CompanyId.HasValue)
                {
                    query = query.Where(u => u.CompanyId == _tenantService.CompanyId.Value);
                }
                var users = await query.ToListAsync();
                var userList = new List<object>();

                foreach (var user in users)
                {
                    var roles = await _userManager.GetRolesAsync(user);
                    var role = roles.FirstOrDefault() ?? "Client";

                    // Try to fetch profile info to display meaningful identifiers (like Store Name or Vehicle Reg)
                    string? profileInfo = null;
                    if (role == SD.Role_StandardUser)
                    {
                        var store = await _db.StoreProfiles.FirstOrDefaultAsync(s => s.ApplicantId == user.Id);
                        if (store != null) profileInfo = store.StoreName;
                    }
                    else if (role == SD.Role_Delivery)
                    {
                        var delivery = await _db.DeliveryProfiles.FirstOrDefaultAsync(d => d.ApplicantId == user.Id);
                        if (delivery != null) profileInfo = delivery.RegistrationNumber;
                    }

                    userList.Add(new
                    {
                        Id = user.Id,
                        Name = user.Name,
                        Email = user.Email,
                        Role = role,
                        IsApproved = user.IsApproved,
                        IsDeactivated = user.IsDeactivated,
                        ProfileInfo = profileInfo
                    });
                }

                _response.Result = userList;
                _response.StatusCode = HttpStatusCode.OK;
                _response.IsSuccess = true;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                return BadRequest(_response);
            }
        }

        [HttpPost("users/{userId}/toggle-approve")]
        public async Task<IActionResult> ToggleApproveUser(string userId)
        {
            try
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("User not found");
                    return NotFound(_response);
                }

                user.IsApproved = !user.IsApproved;
                var result = await _userManager.UpdateAsync(user);

                if (!result.Succeeded)
                {
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("Failed to update user approval status");
                    return BadRequest(_response);
                }

                _response.Result = new { IsApproved = user.IsApproved };
                _response.StatusCode = HttpStatusCode.OK;
                _response.IsSuccess = true;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                return BadRequest(_response);
            }
        }

        [HttpPost("users/create")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                    return BadRequest(_response);
                }

                var existingUser = await _userManager.FindByEmailAsync(request.Email);
                if (existingUser != null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("User with this email already exists.");
                    return BadRequest(_response);
                }

                var newUser = new ApplicationUser
                {
                    UserName = request.Email,
                    Email = request.Email,
                    Name = request.Name,
                    IsApproved = true, // Admins bypass the pending state
                    CompanyId = _tenantService.CompanyId
                };

                var result = await _userManager.CreateAsync(newUser, request.Password);
                if (!result.Succeeded)
                {
                    _response.IsSuccess = false;
                    _response.ErrorMessages = result.Errors.Select(e => e.Description).ToList();
                    return BadRequest(_response);
                }

                await _userManager.AddToRoleAsync(newUser, request.Role);

                // Send Welcome Email
                try
                {
                    var emailBody = $@"
                        <div style='font-family: Arial, sans-serif; padding: 20px;'>
                            <h2>Welcome to Optimum Evolution III</h2>
                            <p>Hello {newUser.Name},</p>
                            <p>You have been invited to join the QMS portal as a <strong>{request.Role}</strong>.</p>
                            <p>Here are your initial login credentials:</p>
                            <p><strong>Email:</strong> {newUser.Email}<br/>
                            <strong>Password:</strong> {request.Password}</p>
                            <p>Please log in and change your password as soon as possible.</p>
                        </div>";
                    await _emailSender.SendEmailAsync(newUser.Email, "Welcome to the QMS Portal", emailBody);
                }
                catch (Exception ex)
                {
                    // Log error but don't fail the user creation
                    Console.WriteLine($"Failed to send welcome email: {ex.Message}");
                }

                _response.Result = new { newUser.Id, newUser.Email, newUser.Name, Role = request.Role };
                _response.StatusCode = HttpStatusCode.Created;
                _response.IsSuccess = true;
                return StatusCode((int)HttpStatusCode.Created, _response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.InternalServerError;
                _response.ErrorMessages.Add(ex.Message);
                return StatusCode((int)HttpStatusCode.InternalServerError, _response);
            }
        }

        [HttpDelete("users/{userId}")]
        public async Task<IActionResult> DeleteUser(string userId)
        {
            try
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("User not found.");
                    return NotFound(_response);
                }

                var result = await _userManager.DeleteAsync(user);
                if (!result.Succeeded)
                {
                    _response.IsSuccess = false;
                    _response.ErrorMessages = result.Errors.Select(e => e.Description).ToList();
                    return BadRequest(_response);
                }

                _response.StatusCode = HttpStatusCode.NoContent;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages = new List<string> { ex.ToString() };
                return BadRequest(_response);
            }
        }

        [HttpPost("users/{userId}/resend-invite")]
        public async Task<IActionResult> ResendInvite(string userId)
        {
            try
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.NotFound;
                    _response.ErrorMessages.Add("User not found.");
                    return NotFound(_response);
                }

                // Generate a new temporary password
                var token = await _userManager.GeneratePasswordResetTokenAsync(user);
                var newTempPassword = Guid.NewGuid().ToString("N").Substring(0, 10) + "A!1a";
                var resetResult = await _userManager.ResetPasswordAsync(user, token, newTempPassword);

                if (!resetResult.Succeeded)
                {
                    _response.IsSuccess = false;
                    _response.ErrorMessages = resetResult.Errors.Select(e => e.Description).ToList();
                    return BadRequest(_response);
                }

                var roles = await _userManager.GetRolesAsync(user);
                var roleName = roles.FirstOrDefault() ?? "Team Member";

                // Send Welcome Email
                try
                {
                    var emailBody = $@"
                        <div style='font-family: Arial, sans-serif; padding: 20px;'>
                            <h2>Welcome to Optimum Evolution III</h2>
                            <p>Hello {user.Name},</p>
                            <p>You have been invited to join the QMS portal as a <strong>{roleName}</strong>.</p>
                            <p>Here are your new login credentials:</p>
                            <p><strong>Email:</strong> {user.Email}<br/>
                            <strong>Password:</strong> {newTempPassword}</p>
                            <p>Please log in and change your password as soon as possible.</p>
                        </div>";
                    await _emailSender.SendEmailAsync(user.Email, "Your QMS Portal Access (Resend)", emailBody);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Failed to resend welcome email: {ex.Message}");
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("User password was reset, but failed to send email.");
                    return BadRequest(_response);
                }

                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages = new List<string> { ex.ToString() };
                return BadRequest(_response);
            }
        }
    }
}

