using LokalHub.Api.Data;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;
using MySql.Data.MySqlClient;

namespace LokalHub.Api.Services;

public sealed class RentalContractService(AppDbContext db)
{
    private static DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
        DateTime.UtcNow, "Europe/Warsaw"));

    public async Task<object> OptionsAsync(bool canEdit, CancellationToken ct)
    {
        var units = await db.Units.Where(u => u.Purpose == UnitPurpose.Rent && u.Status == UnitStatus.Available)
            .OrderBy(u => u.Number).Select(u => new RentalOption(u.Id,
                u.Floor.Building.Investment.Name + " · " + u.Number)).ToListAsync(ct);
        var clients = await db.Clients.OrderBy(c => c.LastName).ThenBy(c => c.CompanyName)
            .Select(c => new RentalOption(c.Id, c.Kind == ClientKind.Company
                ? c.CompanyName ?? "" : (c.FirstName ?? "") + " " + (c.LastName ?? ""))).ToListAsync(ct);
        return new { units, clients, canEdit };
    }

    public async Task<ServiceResult<object>> TenantAsync(int clientId, CancellationToken ct)
    {
        var contracts = await ListAsync(null, clientId, false, false, ct);
        if (contracts.Count == 0) return ServiceResult<object>.NotFound("Nie znaleziono najemcy.");
        var charges = await db.RentCharges.Where(c => c.RentalContract.ClientId == clientId)
            .OrderByDescending(c => c.DueDate)
            .Select(c => new { c.Id, c.Period, c.RentalContract.Number, Total = c.Rent + c.Utilities,
                c.DueDate, c.Status }).ToListAsync(ct);
        var tickets = await db.Tickets.Where(t => t.ClientId == clientId &&
                db.RentalContracts.Any(c => c.ClientId == clientId && c.UnitId == t.UnitId))
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new { t.Id, t.Title, t.Status }).ToListAsync(ct);
        return ServiceResult<object>.Ok(new { contracts, charges, tickets });
    }

    public async Task<List<RentalRow>> ListAsync(int? unitId, int? clientId, bool ending,
        bool overdue, CancellationToken ct, int? id = null)
    {
        var today = Today;
        var limit = today.AddDays(60);
        var query = db.RentalContracts.AsNoTracking();
        if (id.HasValue) query = query.Where(c => c.Id == id.Value);
        if (unitId.HasValue) query = query.Where(c => c.UnitId == unitId.Value);
        if (clientId.HasValue) query = query.Where(c => c.ClientId == clientId.Value);
        if (ending) query = query.Where(c => c.Status == RentalContractStatus.Active
            && c.EndDate >= today && c.EndDate <= limit);

        var rows = query.Select(c => new
        {
            c.Id, c.Number, c.UnitId, Unit = c.Unit.Floor.Building.Investment.Name + " · " + c.Unit.Number,
            c.ClientId, Client = c.Client.Kind == ClientKind.Company ? c.Client.CompanyName ?? ""
                : (c.Client.FirstName ?? "") + " " + (c.Client.LastName ?? ""),
            c.StartDate, c.EndDate, c.Rent, c.Deposit, c.PaymentDay, c.Status,
            Overdue = c.Charges.Any(ch => ch.Status == PaymentStatus.Overdue ||
                (ch.DueDate < today && ch.Status != PaymentStatus.Paid))
        });
        if (overdue) rows = rows.Where(c => c.Overdue);
        var data = await rows.OrderBy(c => c.EndDate).ThenBy(c => c.Id).ToListAsync(ct);
        return data.Select(c => new RentalRow(c.Id, c.Number, c.UnitId, c.Unit, c.ClientId, c.Client,
            c.StartDate, c.EndDate, c.Rent, c.Deposit, c.PaymentDay, c.Status.ToString(), c.Overdue,
            c.Status == RentalContractStatus.Active ? c.EndDate.DayNumber - today.DayNumber : null)).ToList();
    }

    public async Task<ServiceResult<RentalRow>> GetAsync(int id, CancellationToken ct)
    {
        var row = (await ListAsync(null, null, false, false, ct, id)).SingleOrDefault();
        return row is null ? ServiceResult<RentalRow>.NotFound("Nie znaleziono umowy.")
            : ServiceResult<RentalRow>.Ok(row);
    }

    private static bool ValidMoney(decimal value) =>
        value is >= 0 and <= 9999999999.99m && decimal.Round(value, 2) == value;

    public async Task<ServiceResult<int>> CreateAsync(CreateRental input, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(input.Number) || input.Number.Trim().Length > 255 ||
            input.StartDate.Year < 1000 || input.EndDate <= input.StartDate || input.PaymentDay is < 1 or > 31 ||
            !ValidMoney(input.Rent) || input.Rent == 0 || !ValidMoney(input.Deposit))
            return ServiceResult<int>.BadRequest("Sprawdź numer, okres, kwoty i dzień płatności.");

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        if (!await db.Clients.AnyAsync(c => c.Id == input.ClientId, ct))
            return ServiceResult<int>.NotFound("Nie znaleziono klienta.");

        // Conditional UPDATE serializes competing requests for the same unit.
        var claimed = await db.Units.Where(u => u.Id == input.UnitId &&
                u.Purpose == UnitPurpose.Rent && u.Status == UnitStatus.Available)
            .ExecuteUpdateAsync(set => set.SetProperty(u => u.Status, UnitStatus.Rented), ct);
        if (claimed != 1)
            return ServiceResult<int>.Conflict("Lokal nie jest dostępny do wynajęcia.");

        var contract = new RentalContract
        {
            Number = input.Number.Trim(), UnitId = input.UnitId, ClientId = input.ClientId,
            StartDate = input.StartDate, EndDate = input.EndDate, Rent = input.Rent,
            Deposit = input.Deposit, PaymentDay = input.PaymentDay
        };
        db.RentalContracts.Add(contract);
        History(contract, "Zawarcie umowy najmu");
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.InnerException is MySqlException { Number: 1062 })
        {
            return ServiceResult<int>.Conflict("Numer umowy jest już zajęty.");
        }
        await tx.CommitAsync(ct);
        return ServiceResult<int>.Created(contract.Id);
    }

    public async Task<ServiceResult<int>> ChangeAsync(int id, DateOnly expectedEnd,
        ExtendRental? extension, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var contract = await db.RentalContracts.SingleOrDefaultAsync(c => c.Id == id, ct);
        if (contract is null) return ServiceResult<int>.NotFound("Nie znaleziono umowy.");
        var active = db.RentalContracts.Where(c => c.Id == id && c.Status == RentalContractStatus.Active
            && c.EndDate == expectedEnd);
        if (contract.EndDate != expectedEnd || contract.Status != RentalContractStatus.Active)
            return ServiceResult<int>.Conflict("Umowa uległa zmianie. Odśwież listę.");

        var today = Today;
        if (extension is not null)
        {
            var rent = extension.Rent ?? contract.Rent;
            if (extension.EndDate <= expectedEnd || !ValidMoney(rent) || rent == 0)
                return ServiceResult<int>.BadRequest("Podaj późniejszą datę końca i dodatni czynsz.");
            if (await active.ExecuteUpdateAsync(set => set.SetProperty(c => c.EndDate, extension.EndDate)
                .SetProperty(c => c.Rent, rent), ct) != 1)
                return ServiceResult<int>.Conflict("Ktoś zmienił umowę. Odśwież listę.");
            History(contract, "Przedłużenie najmu",
                $"{expectedEnd:yyyy-MM-dd} → {extension.EndDate:yyyy-MM-dd}, {contract.Rent:F2} → {rent:F2} zł");
        }
        else
        {
            if (!await db.Handovers.AnyAsync(h => h.RentalContractId == id && h.UnitId == contract.UnitId
                && h.Kind == HandoverKind.Return && h.IsApproved && h.Date >= contract.StartDate
                && h.Date <= today, ct))
                return ServiceResult<int>.Conflict("Wymagany jest zatwierdzony protokół zwrotu lokalu.");
            var status = today < expectedEnd ? RentalContractStatus.Terminated : RentalContractStatus.Ended;
            if (await active.ExecuteUpdateAsync(set => set.SetProperty(c => c.Status, status), ct) != 1)
                return ServiceResult<int>.Conflict("Ktoś zmienił umowę. Odśwież listę.");
            if (await db.Units.Where(u => u.Id == contract.UnitId && u.Status == UnitStatus.Rented)
                .ExecuteUpdateAsync(set => set.SetProperty(u => u.Status, UnitStatus.Available), ct) != 1)
                return ServiceResult<int>.Conflict("Status lokalu uległ zmianie.");
            History(contract, "Zakończenie najmu");
        }
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return ServiceResult<int>.Ok(id);
    }

    private void History(RentalContract contract, string action, string? detail = null) =>
        db.UnitHistory.Add(new UnitHistory
        {
            UnitId = contract.UnitId, Event = action, Description = $"{contract.Number} {detail}".Trim(),
            CreatedAt = DateTime.UtcNow
        });
}
