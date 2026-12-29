using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace API.Migrations
{
    /// <inheritdoc />
    public partial class SeedInitialTasks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TaskItems",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Project = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Assignee = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    DueDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Progress = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TaskItems", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "TaskItems",
                columns: new[] { "Id", "Assignee", "DueDate", "Name", "Progress", "Project", "Status" },
                values: new object[,]
                {
                    { 1, "Olivia Rhye", new DateOnly(2027, 1, 8), "Finalize Q1 product launch plan", 72, "Product", "In progress" },
                    { 2, "Phoenix Baker", new DateOnly(2027, 1, 12), "Update customer onboarding guide", 90, "Operations", "In review" },
                    { 3, "Lana Steiner", new DateOnly(2027, 1, 15), "Review annual vendor agreements", 48, "Finance", "In progress" },
                    { 4, "Demi Wilkinson", new DateOnly(2027, 1, 6), "Complete team access audit", 100, "Security", "Completed" },
                    { 5, "Candice Wu", new DateOnly(2027, 1, 20), "Prepare monthly performance report", 0, "Finance", "Not started" },
                    { 6, "Natali Craig", new DateOnly(2027, 1, 18), "Publish updated support response templates", 35, "Customer Success", "In progress" },
                    { 7, "Drew Cano", new DateOnly(2027, 1, 11), "Schedule stakeholder interviews", 0, "Research", "Not started" },
                    { 8, "Orlando Diggs", new DateOnly(2027, 1, 9), "Resolve open invoice discrepancies", 85, "Finance", "In review" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TaskItems");
        }
    }
}
