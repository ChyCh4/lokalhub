namespace LokalHub.Api.Dtos;

public record CreateRental(string Number, int UnitId, int ClientId, DateOnly StartDate,
    DateOnly EndDate, decimal Rent, decimal Deposit, int PaymentDay);

public record ExtendRental(DateOnly ExpectedEndDate, DateOnly EndDate, decimal? Rent);
public record EndRental(DateOnly ExpectedEndDate);
public record RentalOption(int Id, string Label);

public record RentalRow(int Id, string Number, int UnitId, string Unit, int ClientId, string Client,
    DateOnly StartDate, DateOnly EndDate, decimal Rent, decimal Deposit, int PaymentDay,
    string Status, bool Overdue, int? DaysLeft);
