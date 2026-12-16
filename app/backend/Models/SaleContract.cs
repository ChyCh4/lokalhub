using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class SaleContract
{
    public int Id { get; set; }
    public string Number { get; set; } = string.Empty;
    public SaleContractKind Kind { get; set; }
    public int UnitId { get; set; }
    public int ClientId { get; set; }
    public int? ReservationId { get; set; }
    public DateOnly SignedAt { get; set; }
    public decimal Price { get; set; }
    public string? ScanPath { get; set; }

    public Unit Unit { get; set; } = null!;
    public Client Client { get; set; } = null!;
    public Reservation? Reservation { get; set; }
    public List<Installment> Installments { get; set; } = [];
}
