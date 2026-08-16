using POS.API.Application.BeckEnd.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using POS.API.Application.BeckEnd.Service;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace POS.API.Application.BeckEnd.Data
{
    public class ApplicationdbContext : IdentityDbContext<ApplicationUser>
    {
        private readonly ITenantService _tenantService;

        public ApplicationdbContext(DbContextOptions options, ITenantService tenantService) : base(options)
        {
            _tenantService = tenantService;
        }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Apply global query filter for multi-tenancy
            // Only apply if the user is not a SuperAdmin
            builder.Entity<QmsPolicy>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsObjective>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsInterestedParty>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsRisk>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsOpportunity>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsInstrument>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsSupplier>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsSupplierScore>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsEmployee>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsTrainingRecord>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsDepartment>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsJobTitle>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<DocumentProcedure>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsDocument>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsManagementReview>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsSurvey>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsSurveyQuestion>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsAuditProcess>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsAuditReport>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
            builder.Entity<QmsNcr>().HasQueryFilter(e => (_tenantService.IsSuperAdmin && _tenantService.CompanyId == null) || e.CompanyId == _tenantService.CompanyId);
        }

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            foreach (var entry in ChangeTracker.Entries<IMustHaveCompany>().Where(e => e.State == EntityState.Added))
            {
                if (entry.Entity.CompanyId == Guid.Empty && _tenantService.CompanyId.HasValue)
                {
                    entry.Entity.CompanyId = _tenantService.CompanyId.Value;
                }
            }

            return await base.SaveChangesAsync(cancellationToken);
        }
       
        public DbSet<Company> Companies { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<Branch> Branches { get; set; }
        public DbSet<SystemSetting> SystemSettings { get; set; }
        public DbSet<StoreProfile> StoreProfiles { get; set; }
        public DbSet<ConsultantProfile> ConsultantProfiles { get; set; }
        public DbSet<DeliveryProfile> DeliveryProfiles { get; set; }
        public DbSet<ChatMessage> Chats { get; set; }

        // E-commerce
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }

        // Services
        public DbSet<POS.API.Application.BeckEnd.Models.Service> Services { get; set; }
        public DbSet<ServiceRequest> ServiceRequests { get; set; }

        // QMS
        public DbSet<DocumentProcedure> DocumentProcedures { get; set; }
        public DbSet<QmsDocument> QmsDocuments { get; set; }
        
        // QMS Policy & Objectives
        public DbSet<QmsPolicy> QmsPolicies { get; set; }
        public DbSet<QmsObjective> QmsObjectives { get; set; }
        public DbSet<QmsInterestedParty> QmsInterestedParties { get; set; }
        public DbSet<QmsRisk> QmsRisks { get; set; }
        public DbSet<QmsOpportunity> QmsOpportunities { get; set; }
        public DbSet<QmsInstrument> QmsInstruments { get; set; }
        public DbSet<QmsSupplier> QmsSuppliers { get; set; }
        public DbSet<QmsSupplierScore> QmsSupplierScores { get; set; }
        
        // HR Management
        public DbSet<QmsEmployee> QmsEmployees { get; set; }
        public DbSet<QmsTrainingRecord> QmsTrainingRecords { get; set; }
        public DbSet<QmsDepartment> QmsDepartments { get; set; }
        public DbSet<QmsJobTitle> QmsJobTitles { get; set; }
        
        // Customer Satisfaction Survey
        public DbSet<QmsSurvey> QmsSurveys { get; set; }
        public DbSet<QmsSurveyQuestion> QmsSurveyQuestions { get; set; }
        public DbSet<QmsSurveyAnswer> QmsSurveyAnswers { get; set; }

        public DbSet<QmsAuditProcess> QmsAuditProcesses { get; set; }
        public DbSet<QmsAuditSchedule> QmsAuditSchedules { get; set; }
        public DbSet<QmsAuditReport> QmsAuditReports { get; set; }
        public DbSet<QmsAuditFinding> QmsAuditFindings { get; set; }

        // Management Review
        public DbSet<QmsManagementReview> QmsManagementReviews { get; set; }
        public DbSet<QmsManagementReviewMinute> QmsManagementReviewMinutes { get; set; }

        // NCR Management
        public DbSet<QmsNcr> QmsNcrs { get; set; }
    }
}

