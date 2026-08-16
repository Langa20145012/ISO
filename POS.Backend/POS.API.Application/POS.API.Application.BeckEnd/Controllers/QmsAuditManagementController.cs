using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class QmsAuditManagementController : ControllerBase
    {
        private readonly ApplicationdbContext _context;

        public QmsAuditManagementController(ApplicationdbContext context)
        {
            _context = context;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        [HttpGet("matrix/{year}")]
        public async Task<ActionResult<IEnumerable<QmsAuditProcessDto>>> GetMatrix(int year)
        {
            var userId = GetUserId();
            var processes = await _context.QmsAuditProcesses
                .Include(p => p.Schedules)
                    .ThenInclude(s => s.Report)
                        .ThenInclude(r => r.Findings)
                .Where(p => p.Year == year)
                .ToListAsync();

            var dtos = processes.Select(p => new QmsAuditProcessDto
            {
                Id = p.Id,
                ProcessName = p.ProcessName,
                Year = p.Year,
                Schedules = p.Schedules.Select(s => new QmsAuditScheduleDto
                {
                    Id = s.Id,
                    ProcessId = s.ProcessId,
                    Month = s.Month,
                    Status = s.Status,
                    Auditor = s.Auditor,
                    ReportId = s.ReportId,
                    Findings = s.Report != null && s.Report.Findings != null
                        ? s.Report.Findings.Select(f => new QmsAuditFindingDto
                          {
                              Id = f.Id,
                              Reference = f.Reference,
                              Description = f.Description,
                              Type = f.Type,
                              CorrectiveAction = f.CorrectiveAction,
                              NcrNumber = f.NcrNumber
                          }).ToList()
                        : new List<QmsAuditFindingDto>()
                }).ToList()
            }).ToList();

            return Ok(new APIResponse { IsSuccess = true, Result = dtos });
        }

        [HttpPost("process")]
        public async Task<ActionResult> AddProcess([FromBody] QmsAuditProcessDto dto)
        {
            var userId = GetUserId();
            var process = new QmsAuditProcess
            {
                ProcessName = dto.ProcessName,
                Year = dto.Year
            };

            _context.QmsAuditProcesses.Add(process);
            await _context.SaveChangesAsync();

            dto.Id = process.Id;
            return Ok(new APIResponse { IsSuccess = true, Result = dto });
        }

        [HttpDelete("process/{id}")]
        public async Task<ActionResult> DeleteProcess(int id)
        {
            var userId = GetUserId();
            var process = await _context.QmsAuditProcesses
                .FirstOrDefaultAsync(p => p.Id == id);

            if (process == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Process not found." } });

            _context.QmsAuditProcesses.Remove(process);
            await _context.SaveChangesAsync();
            return Ok(new APIResponse { IsSuccess = true });
        }

        [HttpPut("schedule")]
        public async Task<ActionResult> UpdateSchedule([FromBody] QmsAuditScheduleDto dto)
        {
            var userId = GetUserId();
            // Verify process belongs to user
            var process = await _context.QmsAuditProcesses
                .FirstOrDefaultAsync(p => p.Id == dto.ProcessId);
            
            if (process == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Process not found." } });

            var schedule = await _context.QmsAuditSchedules
                .FirstOrDefaultAsync(s => s.ProcessId == dto.ProcessId && s.Month == dto.Month);

            if (schedule == null)
            {
                schedule = new QmsAuditSchedule
                {
                    ProcessId = dto.ProcessId,
                    Month = dto.Month,
                    Status = dto.Status ?? "Clear",
                    Auditor = dto.Auditor ?? ""
                };
                _context.QmsAuditSchedules.Add(schedule);
            }
            else
            {
                schedule.Status = dto.Status ?? "Clear";
                schedule.Auditor = dto.Auditor ?? "";
                if (dto.ReportId.HasValue)
                {
                    schedule.ReportId = dto.ReportId.Value;
                }
            }

            await _context.SaveChangesAsync();

            dto.Id = schedule.Id;
            dto.ReportId = schedule.ReportId;
            return Ok(new APIResponse { IsSuccess = true, Result = dto });
        }

        [HttpGet("reports")]
        public async Task<ActionResult> GetReports()
        {
            var userId = GetUserId();
            var reports = await _context.QmsAuditReports
                
                .OrderByDescending(r => r.AuditDate)
                .Select(r => new 
                {
                    r.Id,
                    r.Code,
                    r.AuditType,
                    r.ProcessAudited,
                    r.AuditDate,
                    r.Auditor,
                    r.Status
                })
                .ToListAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = reports });
        }

        [HttpGet("report/{id}")]
        public async Task<ActionResult> GetReport(int id)
        {
            var userId = GetUserId();
            var report = await _context.QmsAuditReports
                .Include(r => r.Findings)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (report == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Report not found." } });

            var dto = new QmsAuditReportDto
            {
                Id = report.Id,
                Code = report.Code,
                AuditType = report.AuditType,
                ProcessAudited = report.ProcessAudited,
                AuditDate = report.AuditDate,
                Auditor = report.Auditor,
                Auditee = report.Auditee,
                Status = report.Status,
                AuditStandard = report.AuditStandard,
                NumberOfNonConformities = report.NumberOfNonConformities,
                NumberOfObservations = report.NumberOfObservations,
                OverallImpressions = report.OverallImpressions,
                TurtleResources = report.TurtleResources,
                TurtleWhom = report.TurtleWhom,
                TurtleInputs = report.TurtleInputs,
                TurtleOutputs = report.TurtleOutputs,
                TurtleHow = report.TurtleHow,
                TurtleMeasures = report.TurtleMeasures,
                Findings = report.Findings.Select(f => new QmsAuditFindingDto
                {
                    Id = f.Id,
                    Reference = f.Reference,
                    Description = f.Description,
                    Type = f.Type,
                    CorrectiveAction = f.CorrectiveAction,
                    NcrNumber = f.NcrNumber
                }).ToList()
            };

            return Ok(new APIResponse { IsSuccess = true, Result = dto });
        }

        [HttpPost("report/create-from-schedule/{scheduleId}")]
        public async Task<ActionResult> CreateReportFromSchedule(int scheduleId)
        {
            var userId = GetUserId();
            var schedule = await _context.QmsAuditSchedules
                .Include(s => s.Process)
                .FirstOrDefaultAsync(s => s.Id == scheduleId);

            if (schedule == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Schedule not found." } });
            if (schedule.ReportId.HasValue) return BadRequest(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Report already exists for this schedule." } });

            var newReport = new QmsAuditReport
            {
                Code = $"AUD-{schedule.Process.Year.ToString().Substring(2)}{schedule.Month.ToString("D2")}-{schedule.ProcessId}",
                AuditType = "Internal Audit",
                ProcessAudited = schedule.Process.ProcessName,
                AuditDate = new DateTime(schedule.Process.Year, schedule.Month, 1, 0, 0, 0, DateTimeKind.Utc),
                Auditor = schedule.Auditor ?? "",
                Auditee = "",
                Status = "Draft",
                AuditStandard = "",
                OverallImpressions = "",
                TurtleResources = "",
                TurtleWhom = "",
                TurtleInputs = "",
                TurtleOutputs = "",
                TurtleHow = "",
                TurtleMeasures = ""
            };

            _context.QmsAuditReports.Add(newReport);
            await _context.SaveChangesAsync();

            schedule.ReportId = newReport.Id;
            await _context.SaveChangesAsync();

            var dto = new QmsAuditReportDto
            {
                Id = newReport.Id,
                Code = newReport.Code,
                AuditType = newReport.AuditType,
                ProcessAudited = newReport.ProcessAudited,
                AuditDate = newReport.AuditDate,
                Auditor = newReport.Auditor,
                Auditee = newReport.Auditee,
                Status = newReport.Status,
                AuditStandard = newReport.AuditStandard,
                NumberOfNonConformities = newReport.NumberOfNonConformities,
                NumberOfObservations = newReport.NumberOfObservations,
                OverallImpressions = newReport.OverallImpressions,
                TurtleResources = newReport.TurtleResources,
                TurtleWhom = newReport.TurtleWhom,
                TurtleInputs = newReport.TurtleInputs,
                TurtleOutputs = newReport.TurtleOutputs,
                TurtleHow = newReport.TurtleHow,
                TurtleMeasures = newReport.TurtleMeasures
            };

            return Ok(new APIResponse { IsSuccess = true, Result = dto });
        }

        [HttpPut("report/{id}")]
        public async Task<ActionResult> UpdateReport(int id, [FromBody] QmsAuditReportDto dto)
        {
            var userId = GetUserId();
            var report = await _context.QmsAuditReports
                .Include(r => r.Findings)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (report == null) return NotFound(new APIResponse { IsSuccess = false, ErrorMessages = new List<string> { "Report not found." } });

            report.AuditType = dto.AuditType ?? "";
            report.ProcessAudited = dto.ProcessAudited ?? "";
            report.AuditDate = dto.AuditDate;
            report.Auditor = dto.Auditor ?? "";
            report.Auditee = dto.Auditee ?? "";
            report.Status = dto.Status ?? "Draft";
            report.AuditStandard = dto.AuditStandard ?? "";
            report.NumberOfNonConformities = dto.NumberOfNonConformities;
            report.NumberOfObservations = dto.NumberOfObservations;
            report.OverallImpressions = dto.OverallImpressions ?? "";
            
            report.TurtleResources = dto.TurtleResources ?? "";
            report.TurtleWhom = dto.TurtleWhom ?? "";
            report.TurtleInputs = dto.TurtleInputs ?? "";
            report.TurtleOutputs = dto.TurtleOutputs ?? "";
            report.TurtleHow = dto.TurtleHow ?? "";
            report.TurtleMeasures = dto.TurtleMeasures ?? "";

            // Update findings
            if (dto.Findings != null)
            {
                // Remove deleted findings
                var findingsToRemove = report.Findings.Where(f => !dto.Findings.Any(df => df.Id == f.Id && df.Id != 0)).ToList();
                _context.QmsAuditFindings.RemoveRange(findingsToRemove);

                foreach (var fDto in dto.Findings)
                {
                    if (fDto.Id == 0)
                    {
                        // Add new
                        report.Findings.Add(new QmsAuditFinding
                        {
                            Reference = fDto.Reference ?? "",
                            Description = fDto.Description ?? "",
                            Type = fDto.Type ?? "Non-conformance",
                            CorrectiveAction = fDto.CorrectiveAction ?? "",
                            NcrNumber = fDto.NcrNumber ?? ""
                        });
                    }
                    else
                    {
                        // Update existing
                        var existing = report.Findings.FirstOrDefault(f => f.Id == fDto.Id);
                        if (existing != null)
                        {
                            existing.Reference = fDto.Reference ?? "";
                            existing.Description = fDto.Description ?? "";
                            existing.Type = fDto.Type ?? "Non-conformance";
                            existing.CorrectiveAction = fDto.CorrectiveAction ?? "";
                            existing.NcrNumber = fDto.NcrNumber ?? "";
                        }
                    }
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new APIResponse { IsSuccess = true });
        }
    }
}


