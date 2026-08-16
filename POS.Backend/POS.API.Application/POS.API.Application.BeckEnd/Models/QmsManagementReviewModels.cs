using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsManagementReview : IMustHaveCompany
    {
        [Key]
        public int Id { get; set; }
        
        public Guid CompanyId { get; set; }

        [Required]
        public string Title { get; set; }
        
        public string ChairedBy { get; set; }
        public string Apologies { get; set; }
        public string Attendance { get; set; }
        
        public DateTime? Date { get; set; }
        public string Time { get; set; }
        public string Venue { get; set; }
        public string Status { get; set; } // Planned, Completed
        
        public string Objective { get; set; }
        public string Agenda { get; set; }
        
        public int Year { get; set; }

        public ICollection<QmsManagementReviewMinute> Minutes { get; set; } = new List<QmsManagementReviewMinute>();
    }

    public class QmsManagementReviewMinute
    {
        [Key]
        public int Id { get; set; }

        public int ReviewId { get; set; }
        [ForeignKey("ReviewId")]
        public QmsManagementReview Review { get; set; }

        public string AgendaItem { get; set; }
        public string Discussion { get; set; }
        public string ActionBy { get; set; }
        public DateTime? TargetDate { get; set; }
        public string Status { get; set; } // Open, Closed
    }
}
