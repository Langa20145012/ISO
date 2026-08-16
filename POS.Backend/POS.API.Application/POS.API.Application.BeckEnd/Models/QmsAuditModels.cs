using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsAuditProcess : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        
        public Guid CompanyId { get; set; }
        
        [Required]
        public string ProcessName { get; set; }
        
        public int Year { get; set; }

        public ICollection<QmsAuditSchedule> Schedules { get; set; } = new List<QmsAuditSchedule>();
    }

    public class QmsAuditSchedule
    {
        [Key]
        public int Id { get; set; }

        public int ProcessId { get; set; }
        [ForeignKey("ProcessId")]
        public QmsAuditProcess Process { get; set; }

        public int Month { get; set; } // 1 = JAN, 12 = DEC
        
        public string Status { get; set; } // Planned, Completed, Rescheduled, Overdue, Clear
        
        public string Auditor { get; set; }

        public int? ReportId { get; set; }
        [ForeignKey("ReportId")]
        public QmsAuditReport Report { get; set; }
    }

    public class QmsAuditReport : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        
        public Guid CompanyId { get; set; }

        public string Code { get; set; } // e.g. AUD-2605-3
        
        public string AuditType { get; set; }
        public string ProcessAudited { get; set; }
        public DateTime? AuditDate { get; set; }
        public string Auditor { get; set; }
        public string Auditee { get; set; }
        public string Status { get; set; } // Draft, Done
        public string AuditStandard { get; set; }
        
        public int? NumberOfNonConformities { get; set; }
        public int? NumberOfObservations { get; set; }
        
        public string OverallImpressions { get; set; }

        // Turtle Format Process Analysis
        public string TurtleResources { get; set; }
        public string TurtleWhom { get; set; }
        public string TurtleInputs { get; set; }
        public string TurtleOutputs { get; set; }
        public string TurtleHow { get; set; }
        public string TurtleMeasures { get; set; }

        public ICollection<QmsAuditFinding> Findings { get; set; } = new List<QmsAuditFinding>();
    }

    public class QmsAuditFinding
    {
        [Key]
        public int Id { get; set; }

        public int AuditReportId { get; set; }
        [ForeignKey("AuditReportId")]
        public QmsAuditReport AuditReport { get; set; }

        public string Reference { get; set; }
        public string Description { get; set; }
        public string Type { get; set; } // Non-conformance or OFI
        public string CorrectiveAction { get; set; }
        public string NcrNumber { get; set; }
    }
}
