using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Ticket
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public int? ClientId { get; set; }
    public TicketKind Kind { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketStatus Status { get; set; } = TicketStatus.New;
    public string? TechnicianId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateOnly? DueDate { get; set; }
    public DateTime? ClosedAt { get; set; }
    public decimal? QuoteAmount { get; set; }
    public QuoteDecision? QuoteDecision { get; set; }
    public string? Resolution { get; set; }

    public Unit Unit { get; set; } = null!;
    public Client? Client { get; set; }
    public AppUser? Technician { get; set; }
}
