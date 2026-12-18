using System.ComponentModel.DataAnnotations;
using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Dtos;

public record ClientDto(
    int Id,
    ClientKind Kind,
    string? FirstName,
    string? LastName,
    string? CompanyName,
    string? TaxId,
    string? Pesel,
    string Email,
    string Phone);

public record ClientReservationSummaryDto(
    int Id,
    int UnitId,
    string UnitNumber,
    DateTime CreatedAt,
    DateOnly ValidUntil,
    decimal Fee,
    ReservationStatus Status);

public record ClientSaleContractSummaryDto(
    int Id,
    int UnitId,
    string UnitNumber,
    string Number,
    SaleContractKind Kind,
    DateOnly SignedAt,
    decimal Price);

public record ClientRentalContractSummaryDto(
    int Id,
    int UnitId,
    string UnitNumber,
    string Number,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal Rent,
    RentalContractStatus Status);

public record ClientDetailsDto(
    int Id,
    ClientKind Kind,
    string? FirstName,
    string? LastName,
    string? CompanyName,
    string? TaxId,
    string? Pesel,
    string Email,
    string Phone,
    List<ClientReservationSummaryDto> Reservations,
    List<ClientSaleContractSummaryDto> SaleContracts,
    List<ClientRentalContractSummaryDto> RentalContracts);

public record CreateClientRequest(
    [Required] ClientKind Kind,
    [MaxLength(255)] string? FirstName,
    [MaxLength(255)] string? LastName,
    [MaxLength(255)] string? CompanyName,
    [MaxLength(255)] string? TaxId,
    [MaxLength(255)] string? Pesel,
    [Required, EmailAddress, MaxLength(255)] string Email,
    [Required, Phone, MaxLength(255)] string Phone);

public record UpdateClientRequest(
    [Required] ClientKind Kind,
    [MaxLength(255)] string? FirstName,
    [MaxLength(255)] string? LastName,
    [MaxLength(255)] string? CompanyName,
    [MaxLength(255)] string? TaxId,
    [MaxLength(255)] string? Pesel,
    [Required, EmailAddress, MaxLength(255)] string Email,
    [Required, Phone, MaxLength(255)] string Phone);
