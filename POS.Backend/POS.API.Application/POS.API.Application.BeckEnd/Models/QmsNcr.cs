using System;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsNcr : IMustHaveCompany
    {
        public int Id { get; set; }
        public string NcrNumber { get; set; }
        public string Type { get; set; } // External or Internal
        public string IssuedTo { get; set; } // The name of the Supplier or Employee
        public int? SupplierId { get; set; } // Nullable, in case it's internal
        
        public DateTime DateIssued { get; set; }
        public DateTime DueDate { get; set; }
        
        public string ProblemSummary { get; set; }
        public string DetailedDescription { get; set; }
        
        // JSON strings storing arrays of image or document URLs
        public string Photos { get; set; } 
        public string Annexures { get; set; }
        
        public string Status { get; set; } // OPEN, CLOSED
        public bool RecipientSubmitted { get; set; }
        
        // Supplier Response fields
        public string RootCause { get; set; }
        public string CorrectiveAction { get; set; }
        public string PreventativeAction { get; set; }
        public DateTime? ResponseDate { get; set; }
        
        // Public Access Token
        public Guid Token { get; set; }
        
        public Guid CompanyId { get; set; }
    }
}
