using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace POS.API.Application.BeckEnd.Data.Migrations
{
    /// <inheritdoc />
    public partial class sss00000000 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "QmsSupplierScores",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SupplierId = table.Column<int>(type: "int", nullable: false),
                    Month = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Year = table.Column<int>(type: "int", nullable: false),
                    QualityScore = table.Column<int>(type: "int", nullable: true),
                    DeliveryScore = table.Column<int>(type: "int", nullable: true),
                    CommunicationScore = table.Column<int>(type: "int", nullable: true),
                    Ncrs = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QmsSupplierScores", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "QmsSupplierScores");
        }
    }
}
