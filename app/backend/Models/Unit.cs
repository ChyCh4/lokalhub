using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Unit
{
    public int Id { get; set; }
    public int FloorId { get; set; }
    public int? ParentUnitId { get; set; }
    public string Number { get; set; } = string.Empty;
    public UnitType Type { get; set; }
    public UnitPurpose Purpose { get; set; }
    public decimal Area { get; set; }
    public int Rooms { get; set; }
    public string? Exposure { get; set; }
    public decimal? BalconyArea { get; set; }
    public UnitStatus Status { get; set; } = UnitStatus.Available;

    public Floor Floor { get; set; } = null!;
    public Unit? ParentUnit { get; set; }
    public List<Unit> AttachedUnits { get; set; } = [];
    public List<UnitPrice> Prices { get; set; } = [];
    public List<UnitHistory> History { get; set; } = [];
}
