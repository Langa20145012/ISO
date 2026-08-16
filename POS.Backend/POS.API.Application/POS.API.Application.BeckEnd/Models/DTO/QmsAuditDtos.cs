using System;
using System.Collections.Generic;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class QmsAuditProcessDto
    {
        public int Id { get; set; }
        public string ProcessName { get; set; }
        public int Year { get; set; }
        public List<QmsAuditScheduleDto> Schedules { get; set; } = new List<QmsAuditScheduleDto>();
    }

    public class QmsAuditScheduleDto
    {
        public int Id { get; set; }
        public int ProcessId { get; set; }
        public int Month { get; set; }
        public string Status { get; set; }
        public string Auditor { get; set; }
        public int? ReportId { get; set; }
        public List<QmsAuditFindingDto> Findings { get; set; } = new List<QmsAuditFindingDto>();
    }

    public class QmsAuditReportDto
    {
        public int Id { get; set; }
        public string Code { get; set; }
        public string AuditType { get; set; }
        public string ProcessAudited { get; set; }
        public DateTime? AuditDate { get; set; }
        public string Auditor { get; set; }
        public string Auditee { get; set; }
        public string Status { get; set; }
        public string AuditStandard { get; set; }
        public int? NumberOfNonConformities { get; set; }
        public int? NumberOfObservations { get; set; }
        public string OverallImpressions { get; set; }

        public string TurtleResources { get; set; }
        public string TurtleWhom { get; set; }
        public string TurtleInputs { get; set; }
        public string TurtleOutputs { get; set; }
        public string TurtleHow { get; set; }
        public string TurtleMeasures { get; set; }

        public List<QmsAuditFindingDto> Findings { get; set; } = new List<QmsAuditFindingDto>();
    }

    public class QmsAuditFindingDto
    {
        public int Id { get; set; }
        public string Reference { get; set; }
        public string Description { get; set; }
        public string Type { get; set; }
        public string CorrectiveAction { get; set; }
        public string NcrNumber { get; set; }
    }
}
