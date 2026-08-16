using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQmsAuditModels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "QmsAuditProcesses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProcessName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Year = table.Column<int>(type: "int", nullable: false),
                    StandardUserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsAuditProcesses", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QmsAuditReports",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Code = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AuditType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ProcessAudited = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AuditDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Auditor = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Auditee = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AuditStandard = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NumberOfNonConformities = table.Column<int>(type: "int", nullable: true),
                    NumberOfObservations = table.Column<int>(type: "int", nullable: true),
                    OverallImpressions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleResources = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleWhom = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleInputs = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleOutputs = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleHow = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TurtleMeasures = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StandardUserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsAuditReports", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QmsAuditSchedules",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProcessId = table.Column<int>(type: "int", nullable: false),
                    Month = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Auditor = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ReportId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsAuditSchedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_QmsAuditSchedules_QmsAuditProcesses_ProcessId",
                        column: x => x.ProcessId,
                        principalTable: "QmsAuditProcesses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_QmsAuditSchedules_QmsAuditReports_ReportId",
                        column: x => x.ReportId,
                        principalTable: "QmsAuditReports",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_QmsAuditSchedules_ProcessId",
                table: "QmsAuditSchedules",
                column: "ProcessId");

            migrationBuilder.CreateIndex(
                name: "IX_QmsAuditSchedules_ReportId",
                table: "QmsAuditSchedules",
                column: "ReportId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "QmsAuditSchedules");

            migrationBuilder.DropTable(
                name: "QmsAuditProcesses");

            migrationBuilder.DropTable(
                name: "QmsAuditReports");
        }
    }
}
