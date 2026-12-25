using System.Net;
using System.Net.Mail;
using LokalHub.Api.Data;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace LokalHub.Api.Services;

public interface IRentalMailer
{
    Task SendAsync(int contractId, DateOnly end, int days, CancellationToken ct);
}

public sealed class RentalMailer(IConfiguration configuration) : IRentalMailer
{
    public async Task SendAsync(int contractId, DateOnly end, int days, CancellationToken ct)
    {
        var settings = configuration.GetRequiredSection("RentalReminders");
        string Required(string key) => settings[key] is { Length: > 0 } value
            ? value : throw new InvalidOperationException($"Brak ustawienia RentalReminders:{key}.");
        using var message = new MailMessage(new MailAddress(Required("From")), new MailAddress(Required("To")))
        {
            Subject = $"LokalHub | Koniec umowy za {days} dni",
            Body = $"Umowa najmu o ID {contractId} kończy się {end:dd.MM.yyyy}. Sprawdź ją w module Najem."
        };
        using var smtp = new SmtpClient(Required("Host"), settings.GetValue("Port", 587)) { EnableSsl = true };
        if (!string.IsNullOrWhiteSpace(settings["User"]))
            smtp.Credentials = new NetworkCredential(settings["User"], Required("Password"));
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeout.CancelAfter(TimeSpan.FromSeconds(20));
        await smtp.SendMailAsync(message, timeout.Token);
    }
}

public sealed class RentalReminders(AppDbContext db, IRentalMailer mailer, ILogger<RentalReminders> log)
{
    public async Task RunAsync(DateOnly today, CancellationToken ct)
    {
        var first = today.AddDays(60);
        var second = today.AddDays(30);
        var ids = await db.RentalContracts.Where(c => c.Status == RentalContractStatus.Active &&
            (c.EndDate == first || c.EndDate == second)).Select(c => c.Id).ToListAsync(ct);
        foreach (var id in ids)
        {
            try { await NotifyAsync(id, today, ct); }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                log.LogError(ex, "Nie udało się dostarczyć przypomnienia dla umowy {Id}.", id);
            }
            finally { db.ChangeTracker.Clear(); }
        }
    }

    private async Task NotifyAsync(int id, DateOnly today, CancellationToken ct)
    {
        // Serialize competing workers and recheck the end date after concurrent edits.
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var records = await db.RentalContracts.FromSql(
            $"SELECT * FROM RentalContracts WHERE Id = {id} FOR UPDATE").AsNoTracking().ToListAsync(ct);
        var contract = records.SingleOrDefault();
        if (contract?.Status != RentalContractStatus.Active) return;
        var days = contract.EndDate.DayNumber - today.DayNumber;
        if (days is not (30 or 60)) return;
        var key = $"Przypomnienie o końcu najmu #{id} / {contract.EndDate:yyyy-MM-dd} / {days} dni";
        if (await db.UnitHistory.AnyAsync(h => h.UnitId == contract.UnitId && h.Event == key, ct)) return;
        await mailer.SendAsync(id, contract.EndDate, days, ct);
        db.UnitHistory.Add(new UnitHistory { UnitId = contract.UnitId, Event = key, CreatedAt = DateTime.UtcNow });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
    }
}

public sealed class RentalReminderWorker(IServiceScopeFactory factory, ILogger<RentalReminderWorker> log)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));
        do
        {
            try
            {
                await using var scope = factory.CreateAsyncScope();
                var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow, "Europe/Warsaw"));
                await scope.ServiceProvider.GetRequiredService<RentalReminders>().RunAsync(today, ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                log.LogError(ex, "Błąd sprawdzania kończących się umów.");
            }
        } while (await timer.WaitForNextTickAsync(ct));
    }
}
