namespace LokalHub.Api.Models;

public class UnitHistory
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public string Event { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? UserId { get; set; }
    public DateTime CreatedAt { get; set; }

    public Unit Unit { get; set; } = null!;
    public AppUser? User { get; set; }
}
