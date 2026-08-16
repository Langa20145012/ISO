using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using POS.API.Application.BeckEnd.Models;
using System.Security.Claims;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QmsCustomerSatisfactionController : ControllerBase
    {
        private readonly ApplicationdbContext _context;
        private readonly IEmailSender _emailSender;
        private readonly IConfiguration _configuration;

        public QmsCustomerSatisfactionController(ApplicationdbContext context, IEmailSender emailSender, IConfiguration configuration)
        {
            _context = context;
            _emailSender = emailSender;
            _configuration = configuration;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        // =======================
        // SETUP SURVEY QUESTIONNAIRE
        // =======================
        
        [HttpGet("questions")]
        [Authorize]
        public async Task<IActionResult> GetQuestions()
        {
            var userId = GetUserId();
            var questions = await _context.QmsSurveyQuestions
                .Where(q => q.IsActive)
                .OrderBy(q => q.Order)
                .ToListAsync();

            if (!questions.Any())
            {
                // Seed default questions if none exist
                var defaultQuestions = new List<string>
                {
                    "The product & service that were provided?",
                    "Our delivery performance?",
                    "Our ability to meet your needs?",
                    "Our response time to request for quotations, enquiries, complaints, etc?",
                    "Would you continue to use our services in the future?"
                };

                for (int i = 0; i < defaultQuestions.Count; i++)
                {
                    var q = new QmsSurveyQuestion
                    {
                        Text = defaultQuestions[i],
                        Order = i + 1,
                        IsActive = true
                    };

                    _context.QmsSurveyQuestions.Add(q);
                    questions.Add(q);
                }
                await _context.SaveChangesAsync();
            }

            return Ok(new APIResponse { IsSuccess = true, Result = questions });
        }

        public class SurveyQuestionDto
        {
            public string Text { get; set; }
            public int Order { get; set; }
            public bool IsActive { get; set; }
        }

        [HttpPut("questions")]
        [Authorize]
        public async Task<IActionResult> UpdateQuestions([FromBody] List<SurveyQuestionDto> updatedQuestions)
        {
            var userId = GetUserId();
            var existingQuestions = await _context.QmsSurveyQuestions
                .Where(q => q.IsActive)
                .ToListAsync();

            // Simple replace strategy for setup
            foreach (var existing in existingQuestions)
            {
                existing.IsActive = false; // Soft delete old questions
            }

            var newQuestions = new List<QmsSurveyQuestion>();
            int order = 1;
            foreach (var q in updatedQuestions)
            {
                newQuestions.Add(new QmsSurveyQuestion
                {
                    Text = q.Text,
                    Order = order++,
                    IsActive = true
                });
            }

            _context.QmsSurveyQuestions.AddRange(newQuestions);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = newQuestions });
        }

        // =======================
        // MANAGE SURVEYS
        // =======================

        [HttpGet("surveys")]
        [Authorize]
        public async Task<IActionResult> GetSurveys()
        {
            var userId = GetUserId();
            var surveys = await _context.QmsSurveys
                .Include(s => s.Answers)
                .ThenInclude(a => a.Question)
                
                .OrderByDescending(s => s.SentDate)
                .ToListAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = surveys });
        }

        public class CreateSurveyDto
        {
            public string CustomerName { get; set; }
            public string CustomerEmail { get; set; }
        }

        [HttpPost("surveys")]
        [Authorize]
        public async Task<IActionResult> CreateSurvey([FromBody] CreateSurveyDto dto)
        {
            var userId = GetUserId();
            
            var survey = new QmsSurvey
            {
                CustomerName = dto.CustomerName,
                CustomerEmail = dto.CustomerEmail,
                Token = Guid.NewGuid(),
                SentDate = DateTime.UtcNow,
                Status = "Pending",
                AdditionalComments = ""
            };

            _context.QmsSurveys.Add(survey);
            await _context.SaveChangesAsync();

            // Send Email
            var frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173"; // Ensure this matches VITE frontend URL
            var surveyLink = $"{frontendUrl}/survey/{survey.Token}";
            
            var emailBody = $@"
                <h2>Customer Satisfaction Survey</h2>
                <p>Dear {survey.CustomerName},</p>
                <p>Please rate your experience with us by filling out our customer satisfaction survey.</p>
                <p><a href='{surveyLink}' style='padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;'>Start Survey</a></p>
                <p>Or copy this link into your browser: <br/> {surveyLink}</p>
                <br/>
                <p>Thank you!</p>
            ";

            try
            {
                await _emailSender.SendEmailAsync(survey.CustomerEmail, "Please rate your experience", emailBody);
            }
            catch (Exception)
            {
                // Email failure is caught and logged in SmtpEmailSender, we can still proceed.
            }

            return Ok(new APIResponse { IsSuccess = true, Result = survey });
        }

        [HttpDelete("surveys/{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteSurvey(int id)
        {
            var userId = GetUserId();
            var survey = await _context.QmsSurveys.FirstOrDefaultAsync(s => s.Id == id);
            
            if (survey == null)
            {
                return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Survey not found." } });
            }

            _context.QmsSurveys.Remove(survey);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true });
        }

        // =======================
        // PUBLIC SURVEY ENDPOINTS
        // =======================

        [HttpGet("public/survey/{token}")]
        public async Task<IActionResult> GetPublicSurvey(Guid token)
        {
            var survey = await _context.QmsSurveys.FirstOrDefaultAsync(s => s.Token == token);
            if (survey == null)
                return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Survey link invalid or expired." } });

            if (survey.Status == "Completed")
                return BadRequest(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Survey already submitted." } });

            var questions = await _context.QmsSurveyQuestions
                .Where(q => q.CompanyId == survey.CompanyId && q.IsActive)
                .OrderBy(q => q.Order)
                .ToListAsync();

            // Optional: You could fetch standard user profile to show company name
            var storeProfile = await _context.StoreProfiles.FirstOrDefaultAsync(p => p.ApplicantId == survey.CompanyId.ToString());

            return Ok(new APIResponse 
            { 
                IsSuccess = true, 
                Result = new 
                { 
                    Survey = survey, 
                    Questions = questions,
                    CompanyName = storeProfile?.StoreName ?? "Our Company"
                } 
            });
        }

        public class SubmitSurveyDto
        {
            public string AdditionalComments { get; set; }
            public List<AnswerDto> Answers { get; set; }
        }

        public class AnswerDto
        {
            public int QuestionId { get; set; }
            public int Score { get; set; }
        }

        [HttpPost("public/survey/{token}")]
        public async Task<IActionResult> SubmitPublicSurvey(Guid token, [FromBody] SubmitSurveyDto dto)
        {
            var survey = await _context.QmsSurveys.FirstOrDefaultAsync(s => s.Token == token);
            if (survey == null)
                return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Survey link invalid." } });

            if (survey.Status == "Completed")
                return BadRequest(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Survey already submitted." } });

            double totalScore = 0;
            int count = 0;

            foreach (var ans in dto.Answers)
            {
                var answer = new QmsSurveyAnswer
                {
                    SurveyId = survey.Id,
                    QuestionId = ans.QuestionId,
                    Score = ans.Score
                };
                _context.QmsSurveyAnswers.Add(answer);
                
                totalScore += ans.Score;
                count++;
            }

            survey.AdditionalComments = dto.AdditionalComments ?? "";
            survey.Status = "Completed";
            
            if (count > 0)
                survey.OverallScore = totalScore / count;
            else
                survey.OverallScore = 0;

            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true });
        }
    }
}


