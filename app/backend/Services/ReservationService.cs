using System.Data;
using LokalHub.Api.Data;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace LokalHub.Api.Services;

/// <summary>
/// Manages unit reservations with transactional double-booking prevention and automatic expiration.
/// </summary>
public sealed class ReservationService(AppDbContext db)
{
    public async Task<List<ReservationDto>> GetAllAsync(
        ReservationStatus? status,
        int? unitId,
        int? clientId,
        CancellationToken ct)
    {
        var query = db.Reservations
            .AsNoTracking()
            .Include(r => r.Unit)
            .Include(r => r.Client)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(r => r.Status == status.Value);
        }

        if (unitId.HasValue)
        {
            query = query.Where(r => r.UnitId == unitId.Value);
        }

        if (clientId.HasValue)
        {
            query = query.Where(r => r.ClientId == clientId.Value);
        }

        var items = await query
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(ct);

        return items.Select(ToDto).ToList();
    }

    public async Task<ServiceResult<ReservationDto>> GetByIdAsync(int id, CancellationToken ct)
    {
        var reservation = await db.Reservations
            .AsNoTracking()
            .Include(r => r.Unit)
            .Include(r => r.Client)
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        return reservation is null
            ? ServiceResult<ReservationDto>.NotFound("Nie znaleziono rezerwacji o podanym identyfikatorze.")
            : ServiceResult<ReservationDto>.Ok(ToDto(reservation));
    }

    public async Task<ServiceResult<ReservationDto>> CreateAsync(
        CreateReservationRequest request,
        string? currentUserId,
        CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        if (request.ValidUntil < today)
        {
            return ServiceResult<ReservationDto>.BadRequest("Data ważności rezerwacji nie może być wcześniejsza niż dzisiejsza.");
        }

        var salesRepId = !string.IsNullOrWhiteSpace(currentUserId)
            ? currentUserId
            : request.SalesRepId?.Trim();

        if (string.IsNullOrWhiteSpace(salesRepId))
        {
            return ServiceResult<ReservationDto>.BadRequest("Brak identyfikatora handlowca zakładającego rezerwację.");
        }

        var client = await db.Clients.AsNoTracking().FirstOrDefaultAsync(c => c.Id == request.ClientId, ct);
        if (client is null)
        {
            return ServiceResult<ReservationDto>.NotFound("Nie znaleziono wskazanego klienta.");
        }

        var salesRepExists = await db.Users.AsNoTracking().AnyAsync(u => u.Id == salesRepId, ct);
        if (!salesRepExists)
        {
            return ServiceResult<ReservationDto>.NotFound("Nie znaleziono wskazanego handlowca.");
        }

        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);

        var unit = await db.Units.FirstOrDefaultAsync(u => u.Id == request.UnitId, ct);
        if (unit is null)
        {
            return ServiceResult<ReservationDto>.NotFound("Nie znaleziono wskazanego lokalu.");
        }

        if (unit.Status != UnitStatus.Available)
        {
            return ServiceResult<ReservationDto>.Conflict($"Lokal {unit.Number} nie jest dostępny do rezerwacji (aktualny status: {unit.Status}).");
        }

        var hasActiveReservation = await db.Reservations.AnyAsync(
            r => r.UnitId == unit.Id && r.Status == ReservationStatus.Active,
            ct);

        if (hasActiveReservation)
        {
            return ServiceResult<ReservationDto>.Conflict($"Lokal {unit.Number} ma już aktywną rezerwację.");
        }

        var now = DateTime.UtcNow;
        var reservation = new Reservation
        {
            UnitId = unit.Id,
            ClientId = client.Id,
            SalesRepId = salesRepId,
            CreatedAt = now,
            ValidUntil = request.ValidUntil,
            Fee = request.Fee,
            Status = ReservationStatus.Active
        };

        unit.Status = UnitStatus.Reserved;

        db.Reservations.Add(reservation);
        db.UnitHistory.Add(new UnitHistory
        {
            UnitId = unit.Id,
            Event = "Rezerwacja",
            Description = $"Założono rezerwację ważną do {request.ValidUntil:yyyy-MM-dd}.",
            UserId = salesRepId,
            CreatedAt = now
        });

        try
        {
            await db.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }
        catch (DbUpdateException)
        {
            await transaction.RollbackAsync(ct);
            // Unique index on Reservation.ActiveUnitId protects against concurrent double reservations.
            return ServiceResult<ReservationDto>.Conflict($"Lokal {unit.Number} został właśnie zarezerwowany przez innego użytkownika.");
        }

        reservation.Unit = unit;
        reservation.Client = client;

        return ServiceResult<ReservationDto>.Created(ToDto(reservation));
    }

    public async Task<ServiceResult<ReservationDto>> CancelAsync(int id, string? currentUserId, CancellationToken ct)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        var reservation = await db.Reservations
            .Include(r => r.Unit)
            .Include(r => r.Client)
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        if (reservation is null)
        {
            return ServiceResult<ReservationDto>.NotFound("Nie znaleziono rezerwacji o podanym identyfikatorze.");
        }

        if (reservation.Status != ReservationStatus.Active)
        {
            return ServiceResult<ReservationDto>.Conflict("Anulować można wyłącznie aktywną rezerwację.");
        }

        reservation.Status = ReservationStatus.Cancelled;
        if (reservation.Unit.Status == UnitStatus.Reserved)
        {
            reservation.Unit.Status = UnitStatus.Available;
        }

        db.UnitHistory.Add(new UnitHistory
        {
            UnitId = reservation.UnitId,
            Event = "Anulowanie rezerwacji",
            Description = $"Anulowano rezerwację #{reservation.Id}; lokal przywrócono do oferty.",
            UserId = string.IsNullOrWhiteSpace(currentUserId) ? reservation.SalesRepId : currentUserId,
            CreatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return ServiceResult<ReservationDto>.Ok(ToDto(reservation));
    }

    public async Task<int> ExpireOverdueReservationsAsync(CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);

        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        var overdue = await db.Reservations
            .Include(r => r.Unit)
            .Where(r => r.Status == ReservationStatus.Active && r.ValidUntil < today)
            .ToListAsync(ct);

        if (overdue.Count == 0)
        {
            return 0;
        }

        var now = DateTime.UtcNow;
        foreach (var reservation in overdue)
        {
            reservation.Status = ReservationStatus.Expired;
            if (reservation.Unit.Status == UnitStatus.Reserved)
            {
                reservation.Unit.Status = UnitStatus.Available;
            }

            db.UnitHistory.Add(new UnitHistory
            {
                UnitId = reservation.UnitId,
                Event = "Wygaśnięcie rezerwacji",
                Description = $"Rezerwacja #{reservation.Id} wygasła po terminie {reservation.ValidUntil:yyyy-MM-dd}.",
                CreatedAt = now
            });
        }

        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return overdue.Count;
    }

    private static ReservationDto ToDto(Reservation r) => new(
        r.Id,
        r.UnitId,
        r.Unit.Number,
        r.Unit.Status,
        r.ClientId,
        FormatClientName(r.Client),
        r.SalesRepId,
        r.CreatedAt,
        r.ValidUntil,
        r.Fee,
        r.Status);

    private static string FormatClientName(Client client) =>
        client.Kind == ClientKind.Company
            ? client.CompanyName ?? client.Email
            : $"{client.FirstName} {client.LastName}".Trim();
}
