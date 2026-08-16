using System;
using System.Collections.Generic;

namespace POS.API.Application.BeckEnd.Models.DTO
{
    public class QmsManagementReviewDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string ChairedBy { get; set; }
        public string Apologies { get; set; }
        public string Attendance { get; set; }
        public DateTime? Date { get; set; }
        public string Time { get; set; }
        public string Venue { get; set; }
        public string Status { get; set; }
        public string Objective { get; set; }
        public string Agenda { get; set; }
        public int Year { get; set; }
        
        public List<QmsManagementReviewMinuteDto> Minutes { get; set; } = new List<QmsManagementReviewMinuteDto>();
    }

    public class QmsManagementReviewMinuteDto
    {
        public int Id { get; set; }
        public string AgendaItem { get; set; }
        public string Discussion { get; set; }
        public string ActionBy { get; set; }
        public DateTime? TargetDate { get; set; }
        public string Status { get; set; }
    }
}
