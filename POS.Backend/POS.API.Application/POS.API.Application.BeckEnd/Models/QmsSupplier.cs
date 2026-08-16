using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsSupplier : IMustHaveCompany
    {
        public int Id { get; set; }
        public string SupplierName { get; set; }
        public string PhysicalAddress { get; set; }
        public string Division { get; set; }
        public string ContactName { get; set; }
        public string TelNo { get; set; }
        public string Email { get; set; }
        public string CommodityService { get; set; }
        public string Status { get; set; }
        public Guid CompanyId { get; set; }
    }
}
