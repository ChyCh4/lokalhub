using LokalHub.Api.Data;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace LokalHub.Api.Services;

public sealed class TicketService(AppDbContext db)
{
    public async Task<List<TicketDto>> GetAllAsync(TicketFilter filter, CancellationToken ct)
    {
        var query = TicketsWithDetails().AsNoTracking();

        if (filter.InvestmentId.HasValue)
        {
            query = query.Where(t => t.Unit.Floor.Building.InvestmentId == filter.InvestmentId.Value);
        }

        if (filter.UnitId.HasValue)
        {
            query = query.Where(t => t.UnitId == filter.UnitId.Value);
        }

        if (filter.Kind.HasValue)
        {
            query = query.Where(t => t.Kind == filter.Kind.Value);
        }

        if (filter.Status.HasValue)
        {
            query = query.Where(t => t.Status == filter.Status.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.TechnicianId))
        {
            query = query.Where(t => t.TechnicianId == filter.TechnicianId);
        }

        if (filter.DueFrom.HasValue)
        {
            query = query.Where(t => t.DueDate >= filter.DueFrom.Value);
        }

        if (filter.DueTo.HasValue)
        {
            query = query.Where(t => t.DueDate <= filter.DueTo.Value);
        }

        if (filter.Overdue.HasValue)
        {
            var today = Today();
            query = filter.Overdue.Value
                ? query.Where(t => t.Status != TicketStatus.Closed && t.DueDate != null && t.DueDate < today)
                : query.Where(t => t.Status == TicketStatus.Closed || t.DueDate == null || t.DueDate >= today);
        }

        var items = await query
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .ToListAsync(ct);

        return items.Select(ToDto).ToList();
    }

    public async Task<ServiceResult<TicketDto>> GetByIdAsync(int id, CancellationToken ct)
    {
        var ticket = await TicketsWithDetails().AsNoTracking().FirstOrDefaultAsync(t => t.Id == id, ct);

        return ticket is null
            ? TicketNotFound()
            : ServiceResult<TicketDto>.Ok(ToDto(ticket));
    }

    public async Task<ServiceResult<TicketDto>> CreateAsync(
        CreateTicketRequest request,
        string? currentUserId,
        CancellationToken ct)
    {
        var unitExists = await db.Units.AnyAsync(u => u.Id == request.UnitId, ct);
        if (!unitExists)
        {
            return ServiceResult<TicketDto>.NotFound("Nie znaleziono wskazanego lokalu.");
        }

        if (request.ClientId.HasValue && !await db.Clients.AnyAsync(c => c.Id == request.ClientId.Value, ct))
        {
            return ServiceResult<TicketDto>.NotFound("Nie znaleziono wskazanego klienta.");
        }

        var ticket = new Ticket
        {
            UnitId = request.UnitId,
            ClientId = request.ClientId,
            Kind = request.Kind!.Value,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Status = TicketStatus.New,
            CreatedAt = DateTime.UtcNow
        };

        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        db.Tickets.Add(ticket);
        await db.SaveChangesAsync(ct);

        AddHistory(ticket, "Nowe zgłoszenie", $"Dodano zgłoszenie #{ticket.Id}: {ticket.Title}.", currentUserId);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        var created = await TicketsWithDetails().AsNoTracking().FirstAsync(t => t.Id == ticket.Id, ct);
        return ServiceResult<TicketDto>.Created(ToDto(created));
    }

    public async Task<ServiceResult<TicketDto>> AssignAsync(
        int id,
        AssignTicketRequest request,
        string? currentUserId,
        CancellationToken ct)
    {
        var ticket = await TicketsWithDetails().FirstOrDefaultAsync(t => t.Id == id, ct);
        if (ticket is null)
        {
            return TicketNotFound();
        }

        if (ticket.Status == TicketStatus.Closed)
        {
            return ServiceResult<TicketDto>.Conflict("Nie można przypisać technika do zamkniętego zgłoszenia.");
        }

        if (ticket.Kind == TicketKind.TenantChange && ticket.QuoteDecision != QuoteDecision.Accepted)
        {
            return ServiceResult<TicketDto>.Conflict("Zmianę lokatorską można przypisać dopiero po zaakceptowaniu wyceny przez klienta.");
        }

        var dueDate = request.DueDate!.Value;
        if (dueDate != ticket.DueDate && dueDate < Today())
        {
            return ServiceResult<TicketDto>.BadRequest("Termin realizacji nie może być wcześniejszy niż dzisiejsza data.");
        }

        var technician = await db.Users.FirstOrDefaultAsync(u => u.Id == request.TechnicianId, ct);
        if (technician is null)
        {
            return ServiceResult<TicketDto>.NotFound("Nie znaleziono wskazanego technika.");
        }

        if (technician.IsBlocked)
        {
            return ServiceResult<TicketDto>.Conflict("Konto wskazanego technika jest zablokowane.");
        }

        ticket.TechnicianId = technician.Id;
        ticket.Technician = technician;
        ticket.DueDate = dueDate;
        ticket.Status = TicketStatus.InProgress;

        AddHistory(
            ticket,
            "Przypisanie zgłoszenia",
            $"Zgłoszenie #{ticket.Id} przypisano do: {FormatUserName(technician)}, termin {dueDate:yyyy-MM-dd}.",
            currentUserId);

        await db.SaveChangesAsync(ct);

        return ServiceResult<TicketDto>.Ok(ToDto(ticket));
    }

    public async Task<ServiceResult<TicketDto>> CloseAsync(
        int id,
        CloseTicketRequest request,
        string? currentUserId,
        CancellationToken ct)
    {
        var ticket = await TicketsWithDetails().FirstOrDefaultAsync(t => t.Id == id, ct);
        if (ticket is null)
        {
            return TicketNotFound();
        }

        if (ticket.Status != TicketStatus.InProgress)
        {
            return ServiceResult<TicketDto>.Conflict("Zamknąć można wyłącznie zgłoszenie w trakcie naprawy.");
        }

        ticket.Status = TicketStatus.Closed;
        ticket.ClosedAt = DateTime.UtcNow;
        ticket.Resolution = request.Resolution.Trim();

        AddHistory(ticket, "Zamknięcie zgłoszenia", $"Zamknięto zgłoszenie #{ticket.Id}: {ticket.Title}.", currentUserId);

        await db.SaveChangesAsync(ct);

        return ServiceResult<TicketDto>.Ok(ToDto(ticket));
    }

    private IQueryable<Ticket> TicketsWithDetails() => db.Tickets
        .Include(t => t.Unit).ThenInclude(u => u.Floor).ThenInclude(f => f.Building).ThenInclude(b => b.Investment)
        .Include(t => t.Client)
        .Include(t => t.Technician);

    private void AddHistory(Ticket ticket, string eventName, string description, string? userId)
    {
        db.UnitHistory.Add(new UnitHistory
        {
            UnitId = ticket.UnitId,
            Event = eventName,
            Description = description,
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        });
    }

    private static DateOnly Today() => DateOnly.FromDateTime(DateTime.Today);

    private static ServiceResult<TicketDto> TicketNotFound() =>
        ServiceResult<TicketDto>.NotFound("Nie znaleziono zgłoszenia o podanym identyfikatorze.");

    private static TicketDto ToDto(Ticket t) => new(
        t.Id,
        t.Unit.Floor.Building.InvestmentId,
        t.Unit.Floor.Building.Investment.Name,
        t.UnitId,
        t.Unit.Number,
        t.ClientId,
        t.Client is null ? null : FormatClientName(t.Client),
        t.Kind,
        t.Title,
        t.Description,
        t.Status,
        t.TechnicianId,
        t.Technician is null ? null : FormatUserName(t.Technician),
        t.CreatedAt,
        t.DueDate,
        t.Status != TicketStatus.Closed && t.DueDate < Today(),
        t.ClosedAt,
        t.QuoteAmount,
        t.QuoteDecision,
        t.Resolution);

    private static string FormatClientName(Client client) =>
        client.Kind == ClientKind.Company
            ? client.CompanyName ?? client.Email
            : $"{client.FirstName} {client.LastName}".Trim();

    private static string FormatUserName(AppUser user)
    {
        var name = $"{user.FirstName} {user.LastName}".Trim();
        return name.Length > 0 ? name : user.Email ?? user.Id;
    }
}
