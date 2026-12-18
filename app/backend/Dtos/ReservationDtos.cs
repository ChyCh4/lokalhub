using System.ComponentModel.DataAnnotations;
using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Dtos;

public record ReservationDto(
    int Id,
    int UnitId,
    string UnitNumber,
    UnitStatus UnitStatus,
    int ClientId,
    string ClientDisplayName,
    string SalesRepId,
    DateTime CreatedAt,
    DateOnly ValidUntil,
    decimal Fee,
    ReservationStatus Status);

public record CreateReservationRequest(
    [Range(1, int.MaxValue)] int UnitId,
    [Range(1, int.MaxValue)] int ClientId,
    DateOnly ValidUntil,
    [Range(0, double.MaxValue)] decimal Fee,
    string? SalesRepId = null);
