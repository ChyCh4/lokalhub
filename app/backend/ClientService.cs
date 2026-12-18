using LokalHub.Api.Data;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace LokalHub.Api.Services;

/// <summary>
/// Manages client records, validation, and client history queries.
/// </summary>
public sealed class ClientService(AppDbContext db)
{
    public async Task<List<ClientDto>> GetAllAsync(string? search, ClientKind? kind, CancellationToken ct)
    {
        var query = db.Clients.AsNoTracking();

        if (kind.HasValue)
        {
            query = query.Where(c => c.Kind == kind.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(c =>
                (c.FirstName != null && c.FirstName.Contains(term)) ||
                (c.LastName != null && c.LastName.Contains(term)) ||
                (c.CompanyName != null && c.CompanyName.Contains(term)) ||
                (c.TaxId != null && c.TaxId.Contains(term)) ||
                (c.Pesel != null && c.Pesel.Contains(term)) ||
                c.Email.Contains(term) ||
                c.Phone.Contains(term));
        }

        return await query
            .OrderBy(c => c.LastName ?? c.CompanyName ?? c.Email)
            .Select(c => ToDto(c))
            .ToListAsync(ct);
    }

    public async Task<ServiceResult<ClientDetailsDto>> GetByIdAsync(int id, CancellationToken ct)
    {
        var client = await db.Clients
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new ClientDetailsDto(
                c.Id,
                c.Kind,
                c.FirstName,
                c.LastName,
                c.CompanyName,
                c.TaxId,
                c.Pesel,
                c.Email,
                c.Phone,
                c.Reservations
                    .OrderByDescending(r => r.CreatedAt)
                    .Select(r => new ClientReservationSummaryDto(
                        r.Id,
                        r.UnitId,
                        r.Unit.Number,
                        r.CreatedAt,
                        r.ValidUntil,
                        r.Fee,
                        r.Status))
                    .ToList(),
                c.SaleContracts
                    .OrderByDescending(s => s.SignedAt)
                    .Select(s => new ClientSaleContractSummaryDto(
                        s.Id,
                        s.UnitId,
                        s.Unit.Number,
                        s.Number,
                        s.Kind,
                        s.SignedAt,
                        s.Price))
                    .ToList(),
                c.RentalContracts
                    .OrderByDescending(rc => rc.StartDate)
                    .Select(rc => new ClientRentalContractSummaryDto(
                        rc.Id,
                        rc.UnitId,
                        rc.Unit.Number,
                        rc.Number,
                        rc.StartDate,
                        rc.EndDate,
                        rc.Rent,
                        rc.Status))
                    .ToList()))
            .FirstOrDefaultAsync(ct);

        return client is null
            ? ServiceResult<ClientDetailsDto>.NotFound("Nie znaleziono klienta o podanym identyfikatorze.")
            : ServiceResult<ClientDetailsDto>.Ok(client);
    }

    public async Task<ServiceResult<ClientDto>> CreateAsync(CreateClientRequest request, CancellationToken ct)
    {
        var validationError = await ValidateClientDataAsync(
            request.Kind,
            request.FirstName,
            request.LastName,
            request.CompanyName,
            request.TaxId,
            request.Pesel,
            excludeClientId: null,
            ct);

        if (validationError is not null)
        {
            return validationError;
        }

        var client = new Client();
        ApplyFields(client, request.Kind, request.FirstName, request.LastName, request.CompanyName, request.TaxId, request.Pesel, request.Email, request.Phone);

        db.Clients.Add(client);
        await db.SaveChangesAsync(ct);

        return ServiceResult<ClientDto>.Created(ToDto(client));
    }

    public async Task<ServiceResult<ClientDto>> UpdateAsync(int id, UpdateClientRequest request, CancellationToken ct)
    {
        var client = await db.Clients.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (client is null)
        {
            return ServiceResult<ClientDto>.NotFound("Nie znaleziono klienta o podanym identyfikatorze.");
        }

        var validationError = await ValidateClientDataAsync(
            request.Kind,
            request.FirstName,
            request.LastName,
            request.CompanyName,
            request.TaxId,
            request.Pesel,
            excludeClientId: id,
            ct);

        if (validationError is not null)
        {
            return validationError;
        }

        ApplyFields(client, request.Kind, request.FirstName, request.LastName, request.CompanyName, request.TaxId, request.Pesel, request.Email, request.Phone);
        await db.SaveChangesAsync(ct);

        return ServiceResult<ClientDto>.Ok(ToDto(client));
    }

    private async Task<ServiceResult<ClientDto>?> ValidateClientDataAsync(
        ClientKind kind,
        string? firstName,
        string? lastName,
        string? companyName,
        string? taxId,
        string? pesel,
        int? excludeClientId,
        CancellationToken ct)
    {
        if (kind == ClientKind.Person &&
            (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName)))
        {
            return ServiceResult<ClientDto>.BadRequest("Dla osoby fizycznej wymagane są imię i nazwisko.");
        }

        if (kind == ClientKind.Company &&
            (string.IsNullOrWhiteSpace(companyName) || string.IsNullOrWhiteSpace(taxId)))
        {
            return ServiceResult<ClientDto>.BadRequest("Dla firmy wymagane są nazwa firmy oraz NIP.");
        }

        var normalizedPesel = NormalizeOptional(pesel);
        if (normalizedPesel is not null)
        {
            var peselExists = await db.Clients.AnyAsync(
                c => c.Pesel == normalizedPesel && (!excludeClientId.HasValue || c.Id != excludeClientId.Value),
                ct);

            if (peselExists)
            {
                return ServiceResult<ClientDto>.Conflict("Klient z podanym numerem PESEL już istnieje.");
            }
        }

        var normalizedTaxId = NormalizeOptional(taxId);
        if (normalizedTaxId is not null)
        {
            var taxIdExists = await db.Clients.AnyAsync(
                c => c.TaxId == normalizedTaxId && (!excludeClientId.HasValue || c.Id != excludeClientId.Value),
                ct);

            if (taxIdExists)
            {
                return ServiceResult<ClientDto>.Conflict("Klient z podanym numerem NIP już istnieje.");
            }
        }

        return null;
    }

    private static void ApplyFields(
        Client client,
        ClientKind kind,
        string? firstName,
        string? lastName,
        string? companyName,
        string? taxId,
        string? pesel,
        string email,
        string phone)
    {
        client.Kind = kind;
        client.FirstName = NormalizeOptional(firstName);
        client.LastName = NormalizeOptional(lastName);
        client.CompanyName = NormalizeOptional(companyName);
        client.TaxId = NormalizeOptional(taxId);
        client.Pesel = NormalizeOptional(pesel);
        client.Email = email.Trim();
        client.Phone = phone.Trim();
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static ClientDto ToDto(Client c) => new(
        c.Id,
        c.Kind,
        c.FirstName,
        c.LastName,
        c.CompanyName,
        c.TaxId,
        c.Pesel,
        c.Email,
        c.Phone);
}
