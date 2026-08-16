using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsRisk : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Process { get; set; }
        public string RiskDescription { get; set; }
        public string Consequence { get; set; }
        public string Likelihood { get; set; }
        public string Rating { get; set; }
        public string Mitigation { get; set; }
        public Guid CompanyId { get; set; }
    }
}
