using System;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsPolicy : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Category { get; set; }
        public string Status { get; set; }
        public string EffectiveDate { get; set; }
        public string? Content { get; set; }
        
        public Guid CompanyId { get; set; }
    }
}
