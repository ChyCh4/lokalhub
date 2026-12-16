using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Handover
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public HandoverKind Kind { get; set; }
    public int? SaleContractId { get; set; }
    public int? RentalContractId { get; set; }
    public DateOnly Date { get; set; }
    public int KeysCount { get; set; }
    public string? Notes { get; set; }
    public decimal Deductions { get; set; }
    public bool IsApproved { get; set; }
    public string EmployeeId { get; set; } = string.Empty;

    public Unit Unit { get; set; } = null!;
    public SaleContract? SaleContract { get; set; }
    public RentalContract? RentalContract { get; set; }
    public AppUser Employee { get; set; } = null!;
}
