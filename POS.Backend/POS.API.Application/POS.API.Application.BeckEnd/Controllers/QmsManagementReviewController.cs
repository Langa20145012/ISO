using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class QmsManagementReviewController : ControllerBase
    {
        private readonly ApplicationdbContext _context;

        public QmsManagementReviewController(ApplicationdbContext context)
        {
            _context = context;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        [HttpGet]
        public async Task<ActionResult> GetReviews()
        {
            var userId = GetUserId();
            var reviews = await _context.QmsManagementReviews
                .OrderByDescending(r => r.Date)
                .Select(r => new 
                {
                    r.Id,
                    r.Title,
                    r.ChairedBy,
                    r.Date,
                    r.Time,
                    r.Venue,
                    r.Status,
                    r.Year
                })
                .ToListAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = reviews });
        }

        [HttpGet("year/{year}")]
        public async Task<ActionResult> GetReviewsByYear(int year)
        {
            var userId = GetUserId();
            var reviews = await _context.QmsManagementReviews
                .Where(r => r.Year == year)
                .OrderByDescending(r => r.Date)
                .Select(r => new 
                {
                    r.Id,
                    r.Title,
                    r.ChairedBy,
                    r.Date,
                    r.Time,
                    r.Venue,
                    r.Status,
                    r.Year
                })
                .ToListAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = reviews });
        }

        [HttpGet("{id}")]
        public async Task<ActionResult> GetReview(int id)
        {
            var userId = GetUserId();
            var review = await _context.QmsManagementReviews
                .Include(r => r.Minutes)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (review == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Review not found." } });

            var dto = new QmsManagementReviewDto
            {
                Id = review.Id,
                Title = review.Title,
                ChairedBy = review.ChairedBy,
                Apologies = review.Apologies,
                Attendance = review.Attendance,
                Date = review.Date,
                Time = review.Time,
                Venue = review.Venue,
                Status = review.Status,
                Objective = review.Objective,
                Agenda = review.Agenda,
                Year = review.Year,
                Minutes = review.Minutes.Select(m => new QmsManagementReviewMinuteDto
                {
                    Id = m.Id,
                    AgendaItem = m.AgendaItem,
                    Discussion = m.Discussion,
                    ActionBy = m.ActionBy,
                    TargetDate = m.TargetDate,
                    Status = m.Status
                }).ToList()
            };

            return Ok(new APIResponse { IsSuccess = true, Result = dto });
        }

        [HttpPost]
        public async Task<ActionResult> CreateReview([FromBody] QmsManagementReviewDto dto)
        {
            var userId = GetUserId();
            var review = new QmsManagementReview
            {
                Title = dto.Title ?? "",
                ChairedBy = dto.ChairedBy ?? "",
                Apologies = dto.Apologies ?? "",
                Attendance = dto.Attendance ?? "",
                Date = dto.Date,
                Time = dto.Time ?? "",
                Venue = dto.Venue ?? "",
                Status = dto.Status ?? "Planned",
                Objective = dto.Objective ?? "",
                Agenda = dto.Agenda ?? "",
                Year = dto.Year
            };

            // Parse agenda into minutes
            if (!string.IsNullOrWhiteSpace(review.Agenda))
            {
                var agendaLines = review.Agenda.Split('\n');
                foreach (var line in agendaLines)
                {
                    var cleanLine = line.Trim();
                    if (!string.IsNullOrWhiteSpace(cleanLine))
                    {
                        review.Minutes.Add(new QmsManagementReviewMinute
                        {
                            AgendaItem = cleanLine,
                            Discussion = "",
                            ActionBy = "",
                            Status = "Open"
                        });
                    }
                }
            }

            _context.QmsManagementReviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = review.Id });
        }

        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateReview(int id, [FromBody] QmsManagementReviewDto dto)
        {
            var userId = GetUserId();
            var review = await _context.QmsManagementReviews
                .Include(r => r.Minutes)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (review == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Review not found." } });

            review.Title = dto.Title ?? "";
            review.ChairedBy = dto.ChairedBy ?? "";
            review.Apologies = dto.Apologies ?? "";
            review.Attendance = dto.Attendance ?? "";
            review.Date = dto.Date;
            review.Time = dto.Time ?? "";
            review.Venue = dto.Venue ?? "";
            review.Status = dto.Status ?? "Planned";
            review.Objective = dto.Objective ?? "";
            review.Agenda = dto.Agenda ?? "";
            review.Year = dto.Year;

            // Update minutes
            if (dto.Minutes != null)
            {
                // Remove deleted
                var minutesToRemove = review.Minutes.Where(m => !dto.Minutes.Any(dm => dm.Id == m.Id && dm.Id != 0)).ToList();
                _context.QmsManagementReviewMinutes.RemoveRange(minutesToRemove);

                foreach (var mDto in dto.Minutes)
                {
                    if (mDto.Id == 0)
                    {
                        // Add new
                        review.Minutes.Add(new QmsManagementReviewMinute
                        {
                            AgendaItem = mDto.AgendaItem ?? "",
                            Discussion = mDto.Discussion ?? "",
                            ActionBy = mDto.ActionBy ?? "",
                            TargetDate = mDto.TargetDate,
                            Status = mDto.Status ?? "Open"
                        });
                    }
                    else
                    {
                        // Update existing
                        var existing = review.Minutes.FirstOrDefault(m => m.Id == mDto.Id);
                        if (existing != null)
                        {
                            existing.AgendaItem = mDto.AgendaItem ?? "";
                            existing.Discussion = mDto.Discussion ?? "";
                            existing.ActionBy = mDto.ActionBy ?? "";
                            existing.TargetDate = mDto.TargetDate;
                            existing.Status = mDto.Status ?? "Open";
                        }
                    }
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new APIResponse { IsSuccess = true });
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteReview(int id)
        {
            var userId = GetUserId();
            var review = await _context.QmsManagementReviews
                .FirstOrDefaultAsync(r => r.Id == id);

            if (review == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Review not found." } });

            _context.QmsManagementReviews.Remove(review);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true });
        }
    }
}


