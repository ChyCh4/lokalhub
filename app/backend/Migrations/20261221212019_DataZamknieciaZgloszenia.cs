using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LokalHub.Api.Migrations
{
    /// <inheritdoc />
    public partial class DataZamknieciaZgloszenia : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ClosedAt",
                table: "Tickets",
                type: "datetime(6)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClosedAt",
                table: "Tickets");
        }
    }
}
