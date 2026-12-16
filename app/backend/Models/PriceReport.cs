using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class PriceReport
{
    public int Id { get; set; }
    public DateOnly ReportDate { get; set; }
    public string FileName { get; set; } = string.Empty;
    public PriceReportStatus Status { get; set; }
    public string? Message { get; set; }
}
