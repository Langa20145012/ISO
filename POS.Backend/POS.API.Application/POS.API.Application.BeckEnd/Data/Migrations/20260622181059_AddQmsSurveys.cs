using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQmsSurveys : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "QmsSurveyQuestions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Text = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    StandardUserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsSurveyQuestions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QmsSurveys",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CustomerEmail = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Token = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SentDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OverallScore = table.Column<double>(type: "float", nullable: true),
                    AdditionalComments = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StandardUserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsSurveys", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QmsSurveyAnswers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SurveyId = table.Column<int>(type: "int", nullable: false),
                    QuestionId = table.Column<int>(type: "int", nullable: false),
                    Score = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsSurveyAnswers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_QmsSurveyAnswers_QmsSurveyQuestions_QuestionId",
                        column: x => x.QuestionId,
                        principalTable: "QmsSurveyQuestions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_QmsSurveyAnswers_QmsSurveys_SurveyId",
                        column: x => x.SurveyId,
                        principalTable: "QmsSurveys",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_QmsSurveyAnswers_QuestionId",
                table: "QmsSurveyAnswers",
                column: "QuestionId");

            migrationBuilder.CreateIndex(
                name: "IX_QmsSurveyAnswers_SurveyId",
                table: "QmsSurveyAnswers",
                column: "SurveyId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "QmsSurveyAnswers");

            migrationBuilder.DropTable(
                name: "QmsSurveyQuestions");

            migrationBuilder.DropTable(
                name: "QmsSurveys");
        }
    }
}
