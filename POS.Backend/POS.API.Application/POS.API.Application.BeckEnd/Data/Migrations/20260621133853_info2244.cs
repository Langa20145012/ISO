using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class info2244 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CompanyDo",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EmployeeCount",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Facebook",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FinanceRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HrRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Industry",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Instagram",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Linkedin",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MainProducts",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OtherLinks",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PurchasingRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ReleaseApproverRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SalesRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SupplierRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TendersRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TopExecutiveTitle",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TrainingRole",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Twitter",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Website",
                table: "StoreProfiles",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "DocumentProcedures",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ApplicantId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProcedureNo = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IsoClause = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    RevisionNo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    RevisionDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    NextReviewDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Author = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Approver = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Content = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DocumentProcedures", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DocumentProcedures_AspNetUsers_ApplicantId",
                        column: x => x.ApplicantId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DocumentProcedures_ApplicantId",
                table: "DocumentProcedures",
                column: "ApplicantId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DocumentProcedures");

            migrationBuilder.DropColumn(
                name: "CompanyDo",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "EmployeeCount",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Facebook",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "FinanceRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "HrRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Industry",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Instagram",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Linkedin",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "MainProducts",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "OtherLinks",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "PurchasingRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "ReleaseApproverRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "SalesRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "SupplierRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "TendersRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "TopExecutiveTitle",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "TrainingRole",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Twitter",
                table: "StoreProfiles");

            migrationBuilder.DropColumn(
                name: "Website",
                table: "StoreProfiles");
        }
    }
}
