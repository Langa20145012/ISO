using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsOpportunity : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Process { get; set; }
        public string OpportunityDescription { get; set; }
        public string Impact { get; set; }
        public string Likelihood { get; set; }
        public string Rating { get; set; }
        public string Plan { get; set; }
        public Guid CompanyId { get; set; }
    }
}
