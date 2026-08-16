using System;
using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsDepartment : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public Guid CompanyId { get; set; }
    }
}
