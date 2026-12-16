using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class MeterReading
{
    public int Id { get; set; }
    public int UnitId { get; set; }
    public MeterType MeterType { get; set; }
    public decimal Value { get; set; }
    public DateOnly ReadAt { get; set; }
    public string? PhotoPath { get; set; }

    public Unit Unit { get; set; } = null!;
}
