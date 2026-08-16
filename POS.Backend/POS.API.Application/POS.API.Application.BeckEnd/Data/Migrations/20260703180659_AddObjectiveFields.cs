using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddObjectiveFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "QmsObjectives",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "CurrentValue",
                table: "QmsObjectives",
                type: "float",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<string>(
                name: "ResponsiblePerson",
                table: "QmsObjectives",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "TargetValue",
                table: "QmsObjectives",
                type: "float",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<string>(
                name: "Unit",
                table: "QmsObjectives",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Category",
                table: "QmsObjectives");

            migrationBuilder.DropColumn(
                name: "CurrentValue",
                table: "QmsObjectives");

            migrationBuilder.DropColumn(
                name: "ResponsiblePerson",
                table: "QmsObjectives");

            migrationBuilder.DropColumn(
                name: "TargetValue",
                table: "QmsObjectives");

            migrationBuilder.DropColumn(
                name: "Unit",
                table: "QmsObjectives");
        }
    }
}
