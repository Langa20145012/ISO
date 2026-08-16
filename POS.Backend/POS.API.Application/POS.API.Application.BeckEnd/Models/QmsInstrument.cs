using System;
namespace POS.API.Application.BeckEnd.Models
{
    public class QmsInstrument : IMustHaveCompany
    {
        public int Id { get; set; }
        public string Description { get; set; }
        public string SerialNumber { get; set; }
        public string Location { get; set; }
        public DateTime LastCalibrationDate { get; set; }
        public string Interval { get; set; }
        public DateTime NextDueDate { get; set; }
        public string Status { get; set; }
        public string Responsible { get; set; }
        public Guid CompanyId { get; set; }
    }
}
