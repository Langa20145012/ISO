using System;
using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsJobTitle : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public Guid CompanyId { get; set; }
    }
}
