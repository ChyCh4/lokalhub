using LokalHub.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace LokalHub.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Investment> Investments => Set<Investment>();
    public DbSet<Building> Buildings => Set<Building>();
    public DbSet<Floor> Floors => Set<Floor>();
    public DbSet<Unit> Units => Set<Unit>();
    public DbSet<UnitPrice> UnitPrices => Set<UnitPrice>();
    public DbSet<UnitHistory> UnitHistory => Set<UnitHistory>();
    public DbSet<PriceReport> PriceReports => Set<PriceReport>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<SaleContract> SaleContracts => Set<SaleContract>();
    public DbSet<Installment> Installments => Set<Installment>();
    public DbSet<RentalContract> RentalContracts => Set<RentalContract>();
    public DbSet<RentCharge> RentCharges => Set<RentCharge>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<MeterReading> MeterReadings => Set<MeterReading>();
    public DbSet<Handover> Handovers => Set<Handover>();
    public DbSet<Ticket> Tickets => Set<Ticket>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<string>().HaveMaxLength(255);
        configurationBuilder.Properties<decimal>().HavePrecision(12, 2);
        configurationBuilder.Properties<Enum>().HaveConversion<string>().HaveMaxLength(32);

        // MySql.EntityFrameworkCore zwraca kolumny DATE jako DateTime i bez konwersji odczyt DateOnly kończy się wyjątkiem.
        configurationBuilder.Properties<DateOnly>().HaveConversion<DateOnlyToDateTimeConverter>().HaveColumnType("date");
    }

    private sealed class DateOnlyToDateTimeConverter() : ValueConverter<DateOnly, DateTime>(
        date => date.ToDateTime(TimeOnly.MinValue),
        dateTime => DateOnly.FromDateTime(dateTime));

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Unit>(e =>
        {
            e.HasIndex(u => new { u.FloorId, u.Number }).IsUnique();
            e.HasOne(u => u.ParentUnit).WithMany(u => u.AttachedUnits).HasForeignKey(u => u.ParentUnitId);
        });

        builder.Entity<Building>().HasIndex(b => new { b.InvestmentId, b.Code }).IsUnique();
        builder.Entity<Floor>().HasIndex(f => new { f.BuildingId, f.Number }).IsUnique();

        builder.Entity<Reservation>(e =>
        {
            e.Property(r => r.ActiveUnitId)
                .HasComputedColumnSql("CASE WHEN `Status` = 'Active' THEN `UnitId` ELSE NULL END", stored: true);
            e.HasIndex(r => r.ActiveUnitId).IsUnique();
        });

        builder.Entity<SaleContract>().HasIndex(c => c.Number).IsUnique();
        builder.Entity<RentalContract>().HasIndex(c => c.Number).IsUnique();
        builder.Entity<RentCharge>().HasIndex(c => new { c.RentalContractId, c.Period }).IsUnique();
        builder.Entity<PriceReport>().HasIndex(r => r.ReportDate).IsUnique();

        builder.Entity<UnitHistory>().Property(h => h.Description).HasMaxLength(2000);
        builder.Entity<Ticket>().Property(t => t.Description).HasMaxLength(4000);
        builder.Entity<Ticket>().Property(t => t.Resolution).HasMaxLength(4000);
        builder.Entity<Handover>().Property(h => h.Notes).HasMaxLength(4000);
        builder.Entity<PriceReport>().Property(r => r.Message).HasMaxLength(2000);

        foreach (var foreignKey in builder.Model.GetEntityTypes().SelectMany(t => t.GetForeignKeys()))
        {
            if (!foreignKey.DeclaringEntityType.ClrType.Namespace!.StartsWith("Microsoft"))
            {
                foreignKey.DeleteBehavior = DeleteBehavior.Restrict;
            }
        }
    }
}
