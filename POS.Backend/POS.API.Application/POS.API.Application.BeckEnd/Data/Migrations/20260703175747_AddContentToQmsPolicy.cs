using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddContentToQmsPolicy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Content",
                table: "QmsPolicies",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Content",
                table: "QmsPolicies");
        }
    }
}
