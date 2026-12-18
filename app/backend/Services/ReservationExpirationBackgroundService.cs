namespace LokalHub.Api.Services;

/// <summary>
/// Periodically expires overdue active reservations and releases their units back to Available.
/// </summary>
public sealed class ReservationExpirationBackgroundService(
    IServiceScopeFactory scopeFactory,
    ILogger<ReservationExpirationBackgroundService> logger) : BackgroundService
{
    private static readonly TimeSpan CheckInterval = TimeSpan.FromMinutes(5);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(CheckInterval);

        await RunExpirationPassAsync(stoppingToken);

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            await RunExpirationPassAsync(stoppingToken);
        }
    }

    private async Task RunExpirationPassAsync(CancellationToken ct)
    {
        try
        {
            using var scope = scopeFactory.CreateScope();
            var reservationService = scope.ServiceProvider.GetRequiredService<ReservationService>();
            var expiredCount = await reservationService.ExpireOverdueReservationsAsync(ct);

            if (expiredCount > 0)
            {
                logger.LogInformation("Automatycznie wygaszono {Count} przeterminowanych rezerwacji.", expiredCount);
            }
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // Graceful shutdown.
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Błąd podczas automatycznego wygaszania rezerwacji.");
        }
    }
}
