using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace POS.API.Application.BeckEnd.Models
{
    public class QmsSurveyQuestion : IMustHaveCompany
    {
        public int Id { get; set; }
        public Guid CompanyId { get; set; }
        public string Text { get; set; }
        public int Order { get; set; }
        public bool IsActive { get; set; }
    }

    public class QmsSurvey : IMustHaveCompany
    {
        public int Id { get; set; }
        public Guid CompanyId { get; set; }
        public string CustomerName { get; set; }
        public string CustomerEmail { get; set; }
        public Guid Token { get; set; }
        public DateTime SentDate { get; set; }
        public string Status { get; set; } // Pending, Completed
        public double? OverallScore { get; set; } // 0-100 percentage
        public string AdditionalComments { get; set; }
        
        public ICollection<QmsSurveyAnswer> Answers { get; set; } = new List<QmsSurveyAnswer>();
    }

    public class QmsSurveyAnswer
    {
        public int Id { get; set; }
        public int SurveyId { get; set; }
        public QmsSurvey Survey { get; set; }
        
        public int QuestionId { get; set; }
        public QmsSurveyQuestion Question { get; set; }
        
        public int Score { get; set; } // 0-100
    }
}
