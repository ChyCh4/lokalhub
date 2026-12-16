namespace LokalHub.Api.Models;

public class UnitPrice
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public decimal PricePerM2 { get; set; }
    public decimal TotalPrice { get; set; }
    public DateOnly ValidFrom { get; set; }
    public string ChangedByUserId { get; set; } = string.Empty;
    public DateTime ChangedAt { get; set; }

    public Unit Unit { get; set; } = null!;
    public AppUser ChangedByUser { get; set; } = null!;
}
