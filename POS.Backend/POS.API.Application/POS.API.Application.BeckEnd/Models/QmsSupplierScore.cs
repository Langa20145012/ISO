using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsSupplierScore : IMustHaveCompany
    {
        public int Id { get; set; }
        public int SupplierId { get; set; }
        public string Month { get; set; } // e.g. "Jan 2026"
        public int Year { get; set; }     // e.g. 2026
        public int? QualityScore { get; set; }
        public int? DeliveryScore { get; set; }
        public int? CommunicationScore { get; set; }
        public int? Ncrs { get; set; }
        public Guid CompanyId { get; set; }
    }
}
