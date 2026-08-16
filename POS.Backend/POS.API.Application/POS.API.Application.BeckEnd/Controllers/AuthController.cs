using Azure;
using POS.API.Application.BeckEnd.Common;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using POS.API.Application.BeckEnd.Utility;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Security.AccessControl;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using Google.Apis.Auth;
using POS.API.Application.BeckEnd.Service;

namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/Auth")]
    public class AuthController : ControllerBase
    {

        private readonly APIResponse _response;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly string secretKey;
        private readonly IConfiguration _configuration;
        private readonly ApplicationdbContext _db;
        private readonly IJwtTokenGenerator _jwtTokenGenerator;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<AuthController> _logger;
        private readonly IEmailSender _emailSender;
        private readonly ITenantService _tenantService;
        public AuthController(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager,
            IConfiguration configuration, ApplicationdbContext db, IJwtTokenGenerator jwtTokenGenerator, IServiceScopeFactory scopeFactory, ILogger<AuthController> logger, IEmailSender emailSender, ITenantService tenantService)
        {
            _db = db;
            _configuration = configuration;
            secretKey = configuration.GetValue<string>("ApiSettings:Secret") ?? "";
            _jwtTokenGenerator = jwtTokenGenerator;
            _response = new APIResponse();
            _userManager = userManager;
            _roleManager = roleManager;
            _scopeFactory = scopeFactory;
            _logger = logger;
            _emailSender = emailSender;
            _tenantService = tenantService;
        }

        [AllowAnonymous]
        [HttpGet("otp-status")]
        public IActionResult GetOTPStatus()
        {
            var otpSetting = _db.SystemSettings.FirstOrDefault(s => s.Key == "OTP_ENABLED");
            bool otpEnabled = otpSetting == null || otpSetting.Value.Equals("true", StringComparison.OrdinalIgnoreCase);

            _response.Result = new { IsOTPEnabled = otpEnabled };
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [AllowAnonymous]
        [HttpPost("toggle-otp")]
        public async Task<IActionResult> ToggleOTP()
        {
            // Debug check for authentication
            if (User?.Identity?.IsAuthenticated != true)
            {
                _response.StatusCode = HttpStatusCode.Unauthorized;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Authentication failed. The server did not recognize your security token. Please try logging out and in again.");
                return Unauthorized(_response);
            }

            // Manual role check for easier debugging of 401 vs 403
            if (!User.IsInRole(SD.Role_SuperAdmin))
            {
                _response.StatusCode = HttpStatusCode.Forbidden;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Only Super Admins can toggle OTP validation. Your current roles do not have permission.");
                return StatusCode((int)HttpStatusCode.Forbidden, _response);
            }

            var otpSetting = _db.SystemSettings.FirstOrDefault(s => s.Key == "OTP_ENABLED");
            if (otpSetting == null)
            {
                otpSetting = new SystemSetting { Key = "OTP_ENABLED", Value = "false" };
                _db.SystemSettings.Add(otpSetting);
            }
            else
            {
                bool currentState = otpSetting.Value.Equals("true", StringComparison.OrdinalIgnoreCase);
                otpSetting.Value = (!currentState).ToString().ToLower();
            }

            await _db.SaveChangesAsync();

            _response.Result = new { IsOTPEnabled = otpSetting.Value.Equals("true", StringComparison.OrdinalIgnoreCase) };
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpGet("GetUserDetails")]
        public async Task<IActionResult> GetUserDetails()
        {
            var UserDetailsList = new List<UserDetailsDTO>();
            var UserDetails = _db.Users.ToList();
            using var scope = _scopeFactory.CreateScope();
            var loanApplicationService = scope.ServiceProvider.GetRequiredService<ILoanApplicationDetailService>();

            double amount = 0;
            double interest = 0;
            foreach (var item in UserDetails)
            {
                var respObj = await loanApplicationService.SendAsync($"/api/LoanHeader/GetLoanDetails?id={item.Id}", HttpMethod.Get, string.Empty);
                if (respObj != null && respObj.IsSuccess)
                {
                    var resultJson = respObj.Result!.ToString();
                    var loans = JsonSerializer.Deserialize<List<LoanHeader>>(resultJson!);
                    amount = loans!.Sum(amount => amount.TotalAmount);
                }
                UserDetailsList.Add(new UserDetailsDTO()
                {
                    Email = item.Email!,
                    PhoneNumber = item.PhoneNumber!,
                    Name = item.Name!,
                    UserId = item.Id,
                    Amount = amount,
                    Interest = interest
                });

            }
            _response.IsSuccess = true;
            _response.Result = UserDetailsList;
            _response.StatusCode = System.Net.HttpStatusCode.OK;
            return Ok(_response);
        }

        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDTO model)
        {
            if (ModelState.IsValid)
            {
                // Generate a unique 4-digit PIN
                string uniquePin = string.Empty;
                Random random = new Random();
                int attempts = 0;
                while (attempts < 100)
                {
                    string candidate = random.Next(1000, 9999).ToString();
                    bool pinExists = _userManager.Users.Any(u => u.Pin == candidate);
                    if (!pinExists)
                    {
                        uniquePin = candidate;
                        break;
                    }
                    attempts++;
                }

                if (string.IsNullOrEmpty(uniquePin))
                {
                    uniquePin = random.Next(1000, 9999).ToString();
                }
                // Generate 6-digit OTP
                string otp = random.Next(100000, 999999).ToString();

                ApplicationUser newUser = new()
                {
                    Email = model.Email,
                    UserName = model.Email,
                    Name = model.Name,
                    PhoneNumber = model.PhoneNumber,
                    NormalizedEmail = model.Email.ToUpper(),
                    Pin = uniquePin,
                    OTP = otp,
                    OTPExpiration = DateTime.UtcNow.AddDays(1)
                };

                // Authorization check for SuperAdmin creation
                if (model.Role.Equals(SD.Role_SuperAdmin, StringComparison.CurrentCultureIgnoreCase))
                {
                    var superAdmins = await _userManager.GetUsersInRoleAsync(SD.Role_SuperAdmin);
                    if (superAdmins.Count >= 5)
                    {
                        _response.StatusCode = HttpStatusCode.Forbidden;
                        _response.IsSuccess = false;
                        _response.ErrorMessages.Add("Only up to 5 Super Admins can be registered.");
                        return StatusCode((int)HttpStatusCode.Forbidden, _response);
                    }
                }

                var result = await _userManager.CreateAsync(newUser, model.Password);
                if (result.Succeeded)
                {
                    // Ensure all roles exist
                    foreach (var roleName in new[] {
                        SD.Role_SuperAdmin, SD.Role_Admin, SD.Role_Staff,
                        SD.Role_Customer, SD.Role_StandardUser, SD.Role_Delivery, SD.Role_ExternalAuditor, SD.Role_Consultant })
                    {
                        if (!await _roleManager.RoleExistsAsync(roleName))
                            await _roleManager.CreateAsync(new IdentityRole(roleName));
                    }

                    
                    bool isFirstUser = _userManager.Users.Count() == 1; // only this new user exists
                    if (isFirstUser)
                    {
                        newUser.IsApproved = true;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_SuperAdmin);
                        _logger.LogInformation("First user {Email} automatically assigned SuperAdmin role.", newUser.Email);
                    }
                    else if (model.Role.Equals(SD.Role_SuperAdmin, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = true;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_SuperAdmin);
                    }
                    else if (model.Role.Equals(SD.Role_Admin, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = true;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_Admin);
                    }
                    else if (model.Role.Equals(SD.Role_Staff, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = false;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_Staff);
                    }
                    else if (model.Role.Equals(SD.Role_StandardUser, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = false;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_StandardUser);
                    }
                    else if (model.Role.Equals(SD.Role_Delivery, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = false;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_Delivery);
                    }
                    else if (model.Role.Equals(SD.Role_ExternalAuditor, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = false;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_ExternalAuditor);
                    }
                    else if (model.Role.Equals(SD.Role_Consultant, StringComparison.CurrentCultureIgnoreCase))
                    {
                        newUser.IsApproved = true;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_Consultant);
                    }
                    else
                    {
                        // Default fallback
                        newUser.IsApproved = true;
                        await _userManager.AddToRoleAsync(newUser, SD.Role_Customer);
                    }
                    
                    newUser.BranchId = model.BranchId;

                    // Assign CompanyId
                    if (model.CompanyId.HasValue && model.CompanyId.Value != Guid.Empty)
                    {
                        newUser.CompanyId = model.CompanyId;
                    }
                    else if (User.Identity?.IsAuthenticated == true)
                    {
                        var claim = User.FindFirst("CompanyId");
                        if (claim != null && Guid.TryParse(claim.Value, out var cid))
                        {
                            newUser.CompanyId = cid;
                        }
                    }

                    await _userManager.UpdateAsync(newUser);

                    // Send Registration Credentials via SMS (Communication Service) and Email (SMTP)
                    try
                    {
                        if (model.Role.Equals(SD.Role_Customer, StringComparison.CurrentCultureIgnoreCase))
                        {
                            // Send Email for Customer (Member) via SMTP
                            if (!string.IsNullOrEmpty(newUser.Email))
                            {
                                string emailBody = $"Hello {newUser.Name},\n\nThanks for registering with us, welcome to the family!\n\nYour 6-digit verification code is: {newUser.OTP}\n\nBest Regards,\n ISO Team";
                                await _emailSender.SendEmailAsync(newUser.Email, "Welcome to ISO!", emailBody);
                            }

                            // Send SMS for Customer (Member)
                            if (!string.IsNullOrEmpty(newUser.PhoneNumber))
                            {
                                using var scope = _scopeFactory.CreateScope();
                                var communicationService = scope.ServiceProvider.GetRequiredService<ICommunicationDetailService>();

                                SMSRequest smsRequest = new()
                                {
                                    PhoneNumber = newUser.PhoneNumber,
                                    Message = $"Hello {newUser.Name}, welcome to ISO! Your verification code is {newUser.OTP}."
                                };
                                await communicationService.SendAsync("/api/Communication/SendSMS", smsRequest);
                            }
                        }
                        else
                        {
                            // Send Email for Staff/Admin via SMTP
                            if (!string.IsNullOrEmpty(newUser.Email))
                            {
                                string emailBody = $"Hello {newUser.Name},\n\nYour account has been successfully created as {model.Role}.\n\n" +
                                               $"Your 6-digit verification code is: {newUser.OTP}\n\n" +
                                               $"Username: {newUser.Email}\n" +
                                               $"Password: {model.Password}\n" +
                                               $"PIN: {newUser.Pin}\n\n" +
                                               "Please log in to the dashboard to get started.";
                                await _emailSender.SendEmailAsync(newUser.Email, "Welcome to ISO - Your Account Details", emailBody);
                            }

                            // Send SMS for Staff/Admin
                            if (!string.IsNullOrEmpty(newUser.PhoneNumber))
                            {
                                using var scope = _scopeFactory.CreateScope();
                                var communicationService = scope.ServiceProvider.GetRequiredService<ICommunicationDetailService>();

                                SMSRequest smsRequest = new()
                                {
                                    PhoneNumber = newUser.PhoneNumber,
                                    Message = $"Welcome to ISO Application! Your account is ready. Login: {newUser.Email}, Password: {model.Password}, PIN: {newUser.Pin}."
                                };
                                await communicationService.SendAsync("/api/Communication/SendSMS", smsRequest);
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        // Log error but don't fail registration
                        _response.ErrorMessages.Add("User registered but credential notification failed: " + ex.Message);
                    }

                    _response.StatusCode = HttpStatusCode.OK;
                    _response.IsSuccess = true;
                    return Ok(_response);
                }
                else
                {
                    foreach (var error in result.Errors)
                    {
                        _response.ErrorMessages.Add(error.Description);
                    }
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.IsSuccess = false;
                    return BadRequest(_response);
                }
            }
            else
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;
                foreach (var error in ModelState.Values)
                {
                    foreach (var item in error.Errors)
                    {
                        _response.ErrorMessages.Add(item.ErrorMessage);
                    }
                }
                return BadRequest(_response);
            }

        }        

        [HttpPost("login-pin")]
        [AllowAnonymous]
        public async Task<IActionResult> LoginPin([FromBody] LoginPinRequestDTO model)
        {
            try
            {
                if (ModelState.IsValid)
                {
                    var userFromDb = await _userManager.FindByEmailAsync(model.Email);
                    if (userFromDb == null)
                    {
                        userFromDb = await _userManager.FindByNameAsync(model.Email);
                    }

                    if (userFromDb != null)
                    {
                        if (userFromDb.IsDeactivated)
                        {
                            _response.StatusCode = HttpStatusCode.Forbidden;
                            _response.IsSuccess = false;
                            _response.ErrorMessages.Add("User account is deactivated.");
                            return StatusCode(403, _response);
                        }

                        if (!userFromDb.IsApproved)
                        {
                            var rolesCheck = await _userManager.GetRolesAsync(userFromDb);
                            if (rolesCheck.Contains(SD.Role_StandardUser) || rolesCheck.Contains(SD.Role_Delivery) || rolesCheck.Contains(SD.Role_ExternalAuditor))
                            {
                                _response.StatusCode = HttpStatusCode.Forbidden;
                                _response.IsSuccess = false;
                                _response.ErrorMessages.Add("Your account is pending admin approval.");
                                return StatusCode(403, _response);
                            }
                        }

                        if (!string.IsNullOrEmpty(userFromDb.Pin) && userFromDb.Pin == model.Pin)
                        {
                            var roles = await _userManager.GetRolesAsync(userFromDb);
                            var token = _jwtTokenGenerator.GenerateToken(userFromDb, roles);

                            LoginResponseDTO immediateResponse = new()
                            {
                                Id = userFromDb.Id,
                                Email = userFromDb.Email,
                                IsOTPRequired = false,
                                Token = token,
                                Role = roles.FirstOrDefault() ?? string.Empty,
                                Name = userFromDb.Name,
                                BranchId = userFromDb.BranchId?.ToString(),
                                BranchName = _db.Branches.FirstOrDefault(b => b.BranchId == userFromDb.BranchId)?.Name,
                                CompanyId = userFromDb.CompanyId
                            };

                            _response.Result = immediateResponse;
                            _response.StatusCode = HttpStatusCode.OK;
                            _response.IsSuccess = true;
                            return Ok(_response);
                        }
                    }
                }

                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Invalid username or PIN.");
                return BadRequest(_response);
            }
            catch (Exception ex)
            {
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("INTERNAL SERVER ERROR: " + ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDTO model)
        {
            try
            {
                if (ModelState.IsValid)
                {
                    var userFromDb = await _userManager.FindByEmailAsync(model.Email);
                    if (userFromDb != null)
                    {
                        bool isValid = await _userManager.CheckPasswordAsync(userFromDb, model.Password);
                        if (isValid)
                        {
                            if (userFromDb.IsDeactivated)
                            {
                                _response.StatusCode = HttpStatusCode.Forbidden;
                                _response.IsSuccess = false;
                                _response.ErrorMessages.Add("User account is deactivated.");
                                return StatusCode(403, _response);
                            }

                            if (!userFromDb.IsApproved)
                            {
                                var rolesCheck = await _userManager.GetRolesAsync(userFromDb);
                                if (rolesCheck.Contains(SD.Role_StandardUser) || rolesCheck.Contains(SD.Role_Delivery) || rolesCheck.Contains(SD.Role_ExternalAuditor))
                                {
                                    _response.StatusCode = HttpStatusCode.Forbidden;
                                    _response.IsSuccess = false;
                                    _response.ErrorMessages.Add("Your account is pending admin approval.");
                                    return StatusCode(403, _response);
                                }
                            }

                            // Ensure database tables exist (for newly added SystemSettings)
                            _db.Database.EnsureCreated();

                        // Check if OTP is enabled (Force disabled per user request)
                        bool otpEnabled = false; 
                        try {
                            var otpSetting = _db.SystemSettings.FirstOrDefault(s => s.Key == "OTP_ENABLED");
                            if (otpSetting != null) {
                                otpEnabled = otpSetting.Value.Equals("true", StringComparison.OrdinalIgnoreCase);
                            }
                        } catch {
                            otpEnabled = false; 
                        }

                        if (!otpEnabled)
                        {
                            // OTP is disabled, generate JWT immediately
                            var roles = await _userManager.GetRolesAsync(userFromDb);
                            var token = _jwtTokenGenerator.GenerateToken(userFromDb, roles);

                            LoginResponseDTO immediateResponse = new()
                            {
                                Id = userFromDb.Id,
                                Email = userFromDb.Email,
                                IsOTPRequired = false,
                                Token = token,
                                Role = roles.FirstOrDefault() ?? string.Empty,
                                Name = userFromDb.Name,
                                BranchId = userFromDb.BranchId?.ToString(),
                                BranchName = _db.Branches.FirstOrDefault(b => b.BranchId == userFromDb.BranchId)?.Name,
                                CompanyId = userFromDb.CompanyId
                            };

                            _response.Result = immediateResponse;
                            _response.StatusCode = HttpStatusCode.OK;
                            _response.IsSuccess = true;
                            return Ok(_response);
                        }

                        // Generate OTP
                        Random random = new Random();
                        string otp = random.Next(100000, 999999).ToString();

                        // Save OTP to User
                        userFromDb.OTP = otp;
                        userFromDb.OTPExpiration = DateTime.UtcNow.AddDays(1);
                        await _userManager.UpdateAsync(userFromDb);

                        // Send OTP via SMS (Communication Service) and Email (SMTP)
                        try
                        {
                            // Send Email
                            if (!string.IsNullOrEmpty(userFromDb.Email))
                            {
                                string emailBody = $"Your OTP for login is: {otp}. This code expires in 24 hours.";
                                await _emailSender.SendEmailAsync(userFromDb.Email, "Your Login OTP", emailBody);
                            }

                            // Send SMS
                            if (!string.IsNullOrEmpty(userFromDb.PhoneNumber))
                            {
                                using var scope = _scopeFactory.CreateScope();
                                var communicationService = scope.ServiceProvider.GetRequiredService<ICommunicationDetailService>();

                                SMSRequest smsRequest = new()
                                {
                                    PhoneNumber = userFromDb.PhoneNumber,
                                    Message = $"Your Laqhasha Investments Invoice login OTP is: {otp}. Valid for 24 hours."
                                };
                                await communicationService.SendAsync("/api/Communication/SendSMS", smsRequest);
                            }
                        }
                        catch (Exception ex)
                        {
                            // Log error but continue (user might still get one of the two)
                            _response.ErrorMessages.Add("Error sending OTP: " + ex.Message);
                        }

                        LoginResponseDTO otpResponse = new()
                        {
                            Email = userFromDb.Email,
                            IsOTPRequired = true
                        };

                        _response.Result = otpResponse;
                        _response.StatusCode = HttpStatusCode.OK;
                        _response.IsSuccess = true;
                        return Ok(_response);
                    }
                    else
                    {
                        _response.Result = new LoginResponseDTO();
                        _response.StatusCode = HttpStatusCode.BadRequest;
                        _response.IsSuccess = false;
                        _response.ErrorMessages.Add("Invalid Credentials");
                        return BadRequest(_response);
                    }
                }
                _response.Result = new LoginResponseDTO();
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Invalid Credentials");
                return BadRequest(_response);

            }
            else
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;
                foreach (var error in ModelState.Values)
                {
                    foreach (var item in error.Errors)
                    {
                        _response.ErrorMessages.Add(item.ErrorMessage);
                    }
                }
                return BadRequest(_response);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Login error for {Email}", model.Email);
            _response.IsSuccess = false;
            _response.ErrorMessages.Add("INTERNAL SERVER ERROR: " + ex.Message);
            if (ex.InnerException != null) _response.ErrorMessages.Add("INNER: " + ex.InnerException.Message);
            _response.StatusCode = HttpStatusCode.InternalServerError;
            return StatusCode(500, _response);
        }
    }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDTO model)
        {
            if (!ModelState.IsValid)
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;

                foreach (var error in ModelState.Values)
                {
                    foreach (var item in error.Errors)
                    {
                        _response.ErrorMessages.Add(item.ErrorMessage);
                    }
                }
                return BadRequest(_response);
            }

            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null)
            {
                // SECURITY: Do NOT reveal that user does not exist
                _response.StatusCode = HttpStatusCode.OK;
                _response.IsSuccess = true;
                _response.Result = "If the email exists, a reset link has been sent.";
                return Ok(_response);
            }

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);

            // URL-encode token
            token = WebUtility.UrlEncode(token);

            var resetLink = $"{_configuration["ClientApp:BaseUrl"]}/reset-password" + $"?email={model.Email}&token={token}";

            try
            {
                if (model != null && !string.IsNullOrEmpty(model.Email))
                {
                    model.Email = user.Email!;
                    string emailBody = $"Hello {user.Name ?? "User"},<br/><br/>" +
                                       $"We received a request to reset your password. Please click the link below to set a new password:<br/><br/>" +
                                       $"<a href='{resetLink}' style='font-weight:bold;color:#10b981;text-decoration:underline;'>Reset Your Password</a><br/><br/>" +
                                       $"This link is valid for a limited time.<br/><br/>" +
                                       $"Best Regards,<br/>ISO Team";
                    await _emailSender.SendEmailAsync(user.Email!, "Reset Your Password", emailBody);
                }
            }
            catch (Exception ex)
            {
                _response.StatusCode = HttpStatusCode.InternalServerError;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Error sending email: " + ex.Message);
                return StatusCode((int)HttpStatusCode.InternalServerError, _response);
            }

            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            _response.Result = "If the email exists, a reset link has been sent.";

            return Ok(_response);
        }

        [HttpPost("reset-password")]
        [AllowAnonymous]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDTO model)
        {
            if (!ModelState.IsValid)
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;

                foreach (var error in ModelState.Values)
                {
                    foreach (var item in error.Errors)
                    {
                        _response.ErrorMessages.Add(item.ErrorMessage);
                    }
                }
                return BadRequest(_response);
            }

            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null)
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;
                _response.ErrorMessages.Add("Invalid request");
                return BadRequest(_response);
            }

            var result = await _userManager.ResetPasswordAsync(
                user,
                model.Token,
                model.NewPassword
            );

            if (!result.Succeeded)
            {
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.IsSuccess = false;

                foreach (var error in result.Errors)
                {
                    _response.ErrorMessages.Add(error.Description);
                }
                return BadRequest(_response);
            }

            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            _response.Result = "Password has been reset successfully";

            return Ok(_response);
        }

        [HttpPost("VerifyOTP")]
        [AllowAnonymous]
        public async Task<IActionResult> VerifyOTP([FromBody] VerifyOTPRequestDTO model)
        {
            if (ModelState.IsValid)
            {
                var userFromDb = await _userManager.FindByEmailAsync(model.Email);
                if (userFromDb != null)
                {
                    if (userFromDb.OTP == model.OTP && userFromDb.OTPExpiration > DateTime.UtcNow)
                    {
                        // OTP is valid, generate JWT using unified generator
                        var roles = await _userManager.GetRolesAsync(userFromDb);
                        var token = _jwtTokenGenerator.GenerateToken(userFromDb, roles);

                        LoginResponseDTO loginResponse = new()
                        {
                            Id = userFromDb.Id,
                            Email = userFromDb.Email,
                            Token = token,
                            Role = roles.FirstOrDefault() ?? string.Empty,
                            Name = !string.IsNullOrWhiteSpace(userFromDb.Name) ? userFromDb.Name : (userFromDb.Email?.Split('@')[0] ?? "Administrator"),
                            IsOTPRequired = false,
                            BranchId = userFromDb.BranchId?.ToString(),
                            BranchName = _db.Branches.FirstOrDefault(b => b.BranchId == userFromDb.BranchId)?.Name
                        };

                        // Clear OTP
                        userFromDb.OTP = null;
                        userFromDb.OTPExpiration = null;
                        await _userManager.UpdateAsync(userFromDb);

                        _response.Result = loginResponse;
                        _response.StatusCode = HttpStatusCode.OK;
                        _response.IsSuccess = true;
                        return Ok(_response);
                    }
                    else
                    {
                        _response.IsSuccess = false;
                        _response.ErrorMessages.Add("Invalid or expired OTP");
                        _response.StatusCode = HttpStatusCode.BadRequest;
                        return BadRequest(_response);
                    }
                }
            }
            _response.IsSuccess = false;
            _response.ErrorMessages.Add("Invalid Request");
            _response.StatusCode = HttpStatusCode.BadRequest;
            return BadRequest(_response);
        }

        [HttpPost("resend-otp")]
        [AllowAnonymous]
        public async Task<IActionResult> ResendOTP([FromBody] ForgotPasswordRequestDTO model)
        {
            var userFromDb = await _userManager.FindByEmailAsync(model.Email);
            if (userFromDb == null)
            {
                // Security: don't reveal if user exists
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }

            // Generate new 6-digit OTP
            Random random = new Random();
            string otp = random.Next(100000, 999999).ToString();
            userFromDb.OTP = otp;
            userFromDb.OTPExpiration = DateTime.UtcNow.AddDays(1);
            await _userManager.UpdateAsync(userFromDb);

            try
            {
                using var scope = _scopeFactory.CreateScope();
                var communicationService = scope.ServiceProvider.GetRequiredService<ICommunicationDetailService>();

                if (!string.IsNullOrEmpty(userFromDb.Email))
                {
                    string emailBody = $"Hello {userFromDb.Name},\n\nYour new 6-digit verification code is: {userFromDb.OTP}\n\nBest Regards,\n ISO Team";
                    await _emailSender.SendEmailAsync(userFromDb.Email, "Your New Verification Code", emailBody);
                }

                if (!string.IsNullOrEmpty(userFromDb.PhoneNumber))
                {
                    SMSRequest smsRequest = new()
                    {
                        PhoneNumber = userFromDb.PhoneNumber,
                        Message = $"Your new verification code is {userFromDb.OTP}."
                    };
                    await communicationService.SendAsync("/api/Communication/SendSMS", smsRequest);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send Resend OTP");
            }

            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            _response.Result = "OTP resent successfully";
            return Ok(_response);
        }
        
        [AllowAnonymous]
        [HttpPost("google-login")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequestDTO model)
        {
            try
            {
                var settings = new GoogleJsonWebSignature.ValidationSettings()
                {
                    Audience = new List<string>() { _configuration["Authentication:Google:ClientId"]! }
                };

                // Verify the Google token
                var payload = await GoogleJsonWebSignature.ValidateAsync(model.Credential, settings);
                
                if (payload == null)
                {
                    _response.IsSuccess = false;
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.ErrorMessages.Add("Invalid Google Token");
                    return BadRequest(_response);
                }

                // Check if user exists
                var userFromDb = await _userManager.FindByEmailAsync(payload.Email);
                
                if (userFromDb == null)
                {
                    // Create the user since they don't exist
                    userFromDb = new ApplicationUser()
                    {
                        UserName = payload.Email,
                        Email = payload.Email,
                        Name = payload.Name,
                        NormalizedEmail = payload.Email.ToUpper(),
                        EmailConfirmed = true // Since it's from Google
                    };

                    var result = await _userManager.CreateAsync(userFromDb);
                    
                    if (result.Succeeded)
                    {
                        // Default to Customer role
                        if (!await _roleManager.RoleExistsAsync(SD.Role_Customer))
                            await _roleManager.CreateAsync(new IdentityRole(SD.Role_Customer));
                            
                        await _userManager.AddToRoleAsync(userFromDb, SD.Role_Customer);
                    }
                    else
                    {
                        _response.IsSuccess = false;
                        _response.StatusCode = HttpStatusCode.BadRequest;
                        _response.ErrorMessages.Add("Failed to create user from Google account.");
                        return BadRequest(_response);
                    }
                }
                else if (userFromDb.IsDeactivated)
                {
                    _response.StatusCode = HttpStatusCode.BadRequest;
                    _response.IsSuccess = false;
                    _response.ErrorMessages.Add("User account is deactivated.");
                    return BadRequest(_response);
                }

                // Generate JWT Token
                var roles = await _userManager.GetRolesAsync(userFromDb);
                var token = _jwtTokenGenerator.GenerateToken(userFromDb, roles);

                LoginResponseDTO loginResponse = new()
                {
                    Id = userFromDb.Id,
                    Email = userFromDb.Email,
                    Token = token,
                    Role = roles.FirstOrDefault() ?? string.Empty,
                    Name = !string.IsNullOrWhiteSpace(userFromDb.Name) ? userFromDb.Name : payload.Name,
                    IsOTPRequired = false,
                    BranchId = userFromDb.BranchId?.ToString(),
                    BranchName = _db.Branches.FirstOrDefault(b => b.BranchId == userFromDb.BranchId)?.Name
                };

                _response.Result = loginResponse;
                _response.StatusCode = HttpStatusCode.OK;
                _response.IsSuccess = true;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Google Login Error");
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.InternalServerError;
                _response.ErrorMessages.Add("Authentication with Google failed.");
                return StatusCode(500, _response);
            }
        }

        [AllowAnonymous]
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _userManager.Users.ToListAsync();
            Console.WriteLine($"[USERS-DEBUG] Found {users.Count} users in database.");
            var userList = new List<object>();
            
            foreach(var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                Console.WriteLine($"[USERS-DEBUG] User: {user.Email}, Roles: {string.Join(", ", roles)}");
                userList.Add(new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    phoneNumber = user.PhoneNumber,
                    role = roles.FirstOrDefault(),
                    branchId = user.BranchId,
                    isDeactivated = user.IsDeactivated,
                    pin = user.Pin
                });
            }
            
            _response.Result = userList;
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        [HttpPost("update-pin")]
        [AllowAnonymous]
        public async Task<IActionResult> UpdateUserPin([FromBody] UpdatePinRequestDTO model)
        {
            if (model == null || string.IsNullOrEmpty(model.UserId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Invalid request parameters.");
                return BadRequest(_response);
            }

            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("User not found.");
                return NotFound(_response);
            }

            if (!string.IsNullOrEmpty(model.Pin) && (model.Pin.Length != 4 || !model.Pin.All(char.IsDigit)))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("PIN must be exactly 4 digits.");
                return BadRequest(_response);
            }

            user.Pin = model.Pin;
            var result = await _userManager.UpdateAsync(user);
            if (result.Succeeded)
            {
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                _response.Result = new { userId = user.Id, pin = user.Pin };
                return Ok(_response);
            }

            _response.IsSuccess = false;
            _response.StatusCode = HttpStatusCode.BadRequest;
            foreach (var error in result.Errors)
            {
                _response.ErrorMessages.Add(error.Description);
            }
            return BadRequest(_response);
        }

        [HttpGet("store-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> GetStoreProfile([FromQuery] string userId)
        {
            if (string.IsNullOrEmpty(userId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("userId is required.");
                return BadRequest(_response);
            }

            StoreProfile? profile = null;
            if (_tenantService.IsSuperAdmin && _tenantService.CompanyId.HasValue)
            {
                profile = await _db.StoreProfiles.FirstOrDefaultAsync(sp => 
                    _db.Users.Any(u => u.Id == sp.ApplicantId && u.CompanyId == _tenantService.CompanyId.Value));
            }

            if (profile == null)
            {
                profile = await _db.StoreProfiles.FirstOrDefaultAsync(sp => sp.ApplicantId == userId);
            }

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = profile == null ? null : new
            {
                storeName = profile.StoreName,
                tagline = profile.Tagline,
                about = profile.About,
                logoUrl = profile.LogoUrl,
                bannerUrl = profile.BannerUrl,
                address = profile.Address,
                city = profile.City,
                province = profile.Province,
                lat = profile.Lat,
                lng = profile.Lng,
                website = profile.Website,
                linkedin = profile.Linkedin,
                facebook = profile.Facebook,
                instagram = profile.Instagram,
                twitter = profile.Twitter,
                otherLinks = profile.OtherLinks,
                purchasingRole = profile.PurchasingRole,
                supplierRole = profile.SupplierRole,
                hrRole = profile.HrRole,
                trainingRole = profile.TrainingRole,
                releaseApproverRole = profile.ReleaseApproverRole,
                salesRole = profile.SalesRole,
                tendersRole = profile.TendersRole,
                financeRole = profile.FinanceRole,
                topExecutiveTitle = profile.TopExecutiveTitle,
                companyDo = profile.CompanyDo,
                mainProducts = profile.MainProducts,
                industry = profile.Industry,
                employeeCount = profile.EmployeeCount
            };
            return Ok(_response);
        }

        [HttpPut("update-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequestDTO model)
        {
            if (model == null || string.IsNullOrEmpty(model.UserId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Invalid request parameters.");
                return BadRequest(_response);
            }

            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("User not found.");
                return NotFound(_response);
            }

            if (!string.IsNullOrEmpty(model.Name))
            {
                user.Name = model.Name;
            }

            var userRoles = await _userManager.GetRolesAsync(user);
            if (model.IsStandardUser || userRoles.Contains(SD.Role_StandardUser) || userRoles.Contains(SD.Role_Admin) || userRoles.Contains(SD.Role_SuperAdmin))
{
    // Existing Branch handling (kept for backward compatibility)
    Branch? branch = null;
    if (user.BranchId.HasValue)
    {
        branch = await _db.Branches.FindAsync(user.BranchId.Value);
    }

    if (branch == null)
    {
        branch = new Branch
        {
            BranchId = Guid.NewGuid(),
            Name = model.ShopName ?? user.Name,
            Location = model.LocationJson
        };
        _db.Branches.Add(branch);
        user.BranchId = branch.BranchId;
    }
    else
    {
        if (!string.IsNullOrEmpty(model.ShopName))
        {
            branch.Name = model.ShopName;
        }
        if (!string.IsNullOrEmpty(model.LocationJson))
        {
            branch.Location = model.LocationJson;
        }
    }

    // New StoreProfile handling - upsert with all extended fields
    StoreProfile? existingProfile = null;
    if (_tenantService.IsSuperAdmin && _tenantService.CompanyId.HasValue)
    {
        existingProfile = await _db.StoreProfiles.FirstOrDefaultAsync(sp => 
            _db.Users.Any(u => u.Id == sp.ApplicantId && u.CompanyId == _tenantService.CompanyId.Value));
    }

    if (existingProfile == null)
    {
        existingProfile = await _db.StoreProfiles.FirstOrDefaultAsync(sp => sp.ApplicantId == user.Id);
    }

    if (existingProfile == null)
    {
        var companyUser = _tenantService.CompanyId.HasValue
            ? await _db.Users.FirstOrDefaultAsync(u => u.CompanyId == _tenantService.CompanyId.Value)
            : null;

        existingProfile = new StoreProfile
        {
            StoreProfileId = Guid.NewGuid(),
            ApplicantId = companyUser?.Id ?? user.Id,
            StoreName = model.ShopName ?? user.Name
        };
        _db.StoreProfiles.Add(existingProfile);
    }

    // Always update StoreName if provided
    if (!string.IsNullOrEmpty(model.ShopName))
        existingProfile.StoreName = model.ShopName;

    // Map all fields from the flat DTO properties
    if (model.Tagline != null) existingProfile.Tagline = model.Tagline;
    if (model.About != null) existingProfile.About = model.About;
    if (model.LogoUrl != null) existingProfile.LogoUrl = model.LogoUrl;
    if (model.BannerUrl != null) existingProfile.BannerUrl = model.BannerUrl;
    if (model.Address != null) existingProfile.Address = model.Address;
    if (model.City != null) existingProfile.City = model.City;
    if (model.Province != null) existingProfile.Province = model.Province;
    if (model.Lat.HasValue) existingProfile.Lat = model.Lat;
    if (model.Lng.HasValue) existingProfile.Lng = model.Lng;
    if (model.Website != null) existingProfile.Website = model.Website;
    if (model.Linkedin != null) existingProfile.Linkedin = model.Linkedin;
    if (model.Facebook != null) existingProfile.Facebook = model.Facebook;
    if (model.Instagram != null) existingProfile.Instagram = model.Instagram;
    if (model.Twitter != null) existingProfile.Twitter = model.Twitter;
    if (model.OtherLinks != null) existingProfile.OtherLinks = model.OtherLinks;
    if (model.PurchasingRole != null) existingProfile.PurchasingRole = model.PurchasingRole;
    if (model.SupplierRole != null) existingProfile.SupplierRole = model.SupplierRole;
    if (model.HrRole != null) existingProfile.HrRole = model.HrRole;
    if (model.TrainingRole != null) existingProfile.TrainingRole = model.TrainingRole;
    if (model.ReleaseApproverRole != null) existingProfile.ReleaseApproverRole = model.ReleaseApproverRole;
    if (model.SalesRole != null) existingProfile.SalesRole = model.SalesRole;
    if (model.TendersRole != null) existingProfile.TendersRole = model.TendersRole;
    if (model.FinanceRole != null) existingProfile.FinanceRole = model.FinanceRole;
    if (model.TopExecutiveTitle != null) existingProfile.TopExecutiveTitle = model.TopExecutiveTitle;
    if (model.CompanyDo != null) existingProfile.CompanyDo = model.CompanyDo;
    if (model.MainProducts != null) existingProfile.MainProducts = model.MainProducts;
    if (model.Industry != null) existingProfile.Industry = model.Industry;
    if (model.EmployeeCount != null) existingProfile.EmployeeCount = model.EmployeeCount;
}

            var result = await _userManager.UpdateAsync(user);
            if (result.Succeeded)
            {
                await _db.SaveChangesAsync();
                
                var roles = await _userManager.GetRolesAsync(user);
                var token = _jwtTokenGenerator.GenerateToken(user, roles);

                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                _response.Result = new { 
                    userId = user.Id, 
                    name = user.Name, 
                    branchId = user.BranchId,
                    branchName = user.BranchId.HasValue ? _db.Branches.FirstOrDefault(b => b.BranchId == user.BranchId)?.Name : null,
                    branchLocation = user.BranchId.HasValue ? _db.Branches.FirstOrDefault(b => b.BranchId == user.BranchId)?.Location : null,
                    token = token
                };
                return Ok(_response);
            }

            _response.IsSuccess = false;
            _response.StatusCode = HttpStatusCode.BadRequest;
            foreach (var error in result.Errors)
            {
                _response.ErrorMessages.Add(error.Description);
            }
            return BadRequest(_response);
        }

        // ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ Client Profile ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬

        [HttpGet("client-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> GetConsultantProfile([FromQuery] string userId)
        {
            if (string.IsNullOrEmpty(userId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("userId is required.");
                return BadRequest(_response);
            }

            var profile = await _db.ConsultantProfiles.FirstOrDefaultAsync(bp => bp.ApplicantId == userId);

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = profile == null ? null : new ConsultantProfileResponseDTO
            {
                ApplicantId = profile.ApplicantId,
                IdNumber = profile.IdNumber,
                Address = profile.Address,
                City = profile.City,
                Province = profile.Province,
                Lat = profile.Lat,
                Lng = profile.Lng
            };
            return Ok(_response);
        }

        [HttpPut("client-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> SaveConsultantProfile([FromBody] ConsultantProfileRequestDTO model)
        {
            if (model == null || string.IsNullOrEmpty(model.UserId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Invalid request.");
                return BadRequest(_response);
            }

            var existing = await _db.ConsultantProfiles.FirstOrDefaultAsync(bp => bp.ApplicantId == model.UserId);
            if (existing == null)
            {
                existing = new ConsultantProfile
                {
                    ConsultantProfileId = Guid.NewGuid(),
                    ApplicantId = model.UserId
                };
                _db.ConsultantProfiles.Add(existing);
            }

            existing.IdNumber = model.IdNumber;
            existing.Address = model.Address;
            existing.City = model.City;
            existing.Province = model.Province;
            existing.Lat = model.Lat;
            existing.Lng = model.Lng;

            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new ConsultantProfileResponseDTO
            {
                ApplicantId = existing.ApplicantId,
                IdNumber = existing.IdNumber,
                Address = existing.Address,
                City = existing.City,
                Province = existing.Province,
                Lat = existing.Lat,
                Lng = existing.Lng
            };
            return Ok(_response);
        }

        // ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ Delivery Profile ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬

        [HttpGet("delivery-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> GetDeliveryProfile([FromQuery] string userId)
        {
            if (string.IsNullOrEmpty(userId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("userId is required.");
                return BadRequest(_response);
            }

            var profile = await _db.DeliveryProfiles.FirstOrDefaultAsync(dp => dp.ApplicantId == userId);

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = profile == null ? null : new DeliveryProfileResponseDTO
            {
                ApplicantId = profile.ApplicantId,
                VehicleType = profile.VehicleType,
                RegistrationNumber = profile.RegistrationNumber,
                VinNumber = profile.VinNumber,
                DiscExpiryDate = profile.DiscExpiryDate,
                LicenceNumber = profile.LicenceNumber
            };
            return Ok(_response);
        }

        [HttpPut("delivery-profile")]
        [AllowAnonymous]
        public async Task<IActionResult> SaveDeliveryProfile([FromBody] DeliveryProfileRequestDTO model)
        {
            if (model == null || string.IsNullOrEmpty(model.UserId))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Invalid request.");
                return BadRequest(_response);
            }

            var existing = await _db.DeliveryProfiles.FirstOrDefaultAsync(dp => dp.ApplicantId == model.UserId);
            if (existing == null)
            {
                existing = new DeliveryProfile
                {
                    DeliveryProfileId = Guid.NewGuid(),
                    ApplicantId = model.UserId
                };
                _db.DeliveryProfiles.Add(existing);
            }

            existing.VehicleType = model.VehicleType;
            existing.RegistrationNumber = model.RegistrationNumber;
            existing.VinNumber = model.VinNumber;
            existing.DiscExpiryDate = model.DiscExpiryDate;
            existing.LicenceNumber = model.LicenceNumber;

            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new DeliveryProfileResponseDTO
            {
                ApplicantId = existing.ApplicantId,
                VehicleType = existing.VehicleType,
                RegistrationNumber = existing.RegistrationNumber,
                VinNumber = existing.VinNumber,
                DiscExpiryDate = existing.DiscExpiryDate,
                LicenceNumber = existing.LicenceNumber
            };
            return Ok(_response);
        }

        [HttpPost("toggle-status/{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> ToggleUserStatus(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("User not found");
                return NotFound(_response);
            }

            user.IsDeactivated = !user.IsDeactivated;
            if (user.IsDeactivated)
            {
                user.DeactivatedDate = DateTime.UtcNow;
                user.DeactivatedReason = "Deactivated by Administrator";
            }
            else
            {
                user.DeactivatedDate = null;
                user.DeactivatedReason = null;
            }

            await _userManager.UpdateAsync(user);

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = new { isDeactivated = user.IsDeactivated };
            return Ok(_response);
        }

        [AllowAnonymous]
        [HttpGet("test")]
        public IActionResult Test()
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value });
            var identity = User.Identity as ClaimsIdentity;
            return Ok(new { 
                isAuthenticated = User.Identity?.IsAuthenticated,
                name = User.Identity?.Name,
                roleClaimType = identity?.RoleClaimType,
                isInRoleSuperAdmin = User.IsInRole(SD.Role_SuperAdmin),
                claims = claims
            });
        }

        // Helper to safely parse a double from a Dictionary<string,object> value
        // which may be a JsonElement (number or string) from System.Text.Json deserialization.
        private static double? ParseJsonDouble(object? value)
        {
            if (value is System.Text.Json.JsonElement je)
            {
                if (je.ValueKind == System.Text.Json.JsonValueKind.Number)
                    return je.GetDouble();
                if (je.ValueKind == System.Text.Json.JsonValueKind.String)
                    if (double.TryParse(je.GetString(), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var d))
                        return d;
            }
            else if (value != null)
            {
                if (double.TryParse(value.ToString(), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var d))
                    return d;
            }
            return null;
        }

    }

    public class EmailMessageRequest
    {
        public string? ToEmail { get; set; }
        public string? Subject { get; set; }
        public string? Body { get; set; }
        public string? ResetLink { get; set; }
        public string? Token { get; set; }
    }

    public class SMSRequest
    {
        public string? PhoneNumber { get; set; }
        public string? Message { get; set; }
    }
}

