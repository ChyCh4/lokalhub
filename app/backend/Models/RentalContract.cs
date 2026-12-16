using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class RentalContract
{
    public int Id { get; set; }
    public string Number { get; set; } = string.Empty;
    public int UnitId { get; set; }
    public int ClientId { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public decimal Rent { get; set; }
    public decimal Deposit { get; set; }
    public int PaymentDay { get; set; }
    public RentalContractStatus Status { get; set; } = RentalContractStatus.Active;

    public Unit Unit { get; set; } = null!;
    public Client Client { get; set; } = null!;
    public List<RentCharge> Charges { get; set; } = [];
}
