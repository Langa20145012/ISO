using System;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsObjective : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Status { get; set; }
        public string Description { get; set; }
        public int Progress { get; set; }
        public string TargetDate { get; set; }
        public string Owner { get; set; }

        public string? Category { get; set; }
        public double TargetValue { get; set; }
        public double CurrentValue { get; set; }
        public string? Unit { get; set; }
        public string? ResponsiblePerson { get; set; }
        
        public Guid CompanyId { get; set; }
    }
}
