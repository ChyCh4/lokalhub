using System.ComponentModel.DataAnnotations;
using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Dtos;

public record TicketDto(
    int Id,
    int InvestmentId,
    string InvestmentName,
    int UnitId,
    string UnitNumber,
    int? ClientId,
    string? ClientDisplayName,
    TicketKind Kind,
    string Title,
    string Description,
    TicketStatus Status,
    string? TechnicianId,
    string? TechnicianDisplayName,
    DateTime CreatedAt,
    DateOnly? DueDate,
    bool IsOverdue,
    DateTime? ClosedAt,
    decimal? QuoteAmount,
    QuoteDecision? QuoteDecision,
    string? Resolution);

public record TicketFilter(
    int? InvestmentId,
    int? UnitId,
    TicketKind? Kind,
    TicketStatus? Status,
    string? TechnicianId,
    DateOnly? DueFrom,
    DateOnly? DueTo,
    bool? Overdue);

public record CreateTicketRequest(
    [Range(1, int.MaxValue)] int UnitId,
    [Range(1, int.MaxValue)] int? ClientId,
    [Required, EnumDataType(typeof(TicketKind))] TicketKind? Kind,
    [Required, MaxLength(255)] string Title,
    [Required, MaxLength(4000)] string Description);

public record AssignTicketRequest(
    [Required, MaxLength(255)] string TechnicianId,
    [Required] DateOnly? DueDate);

public record CloseTicketRequest(
    [Required, MaxLength(4000)] string Resolution);
