using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Reservation
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public int ClientId { get; set; }
    public string SalesRepId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateOnly ValidUntil { get; set; }
    public decimal Fee { get; set; }
    public ReservationStatus Status { get; set; } = ReservationStatus.Active;
    public int? ActiveUnitId { get; private set; }

    public Unit Unit { get; set; } = null!;
    public Client Client { get; set; } = null!;
    public AppUser SalesRep { get; set; } = null!;
}
