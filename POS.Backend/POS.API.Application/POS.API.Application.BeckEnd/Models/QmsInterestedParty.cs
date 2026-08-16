using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsInterestedParty : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Party { get; set; }
        public string Type { get; set; }
        public string Issue { get; set; }
        public string Process { get; set; }
        public string Treatments { get; set; }
        public Guid CompanyId { get; set; }
    }
}
