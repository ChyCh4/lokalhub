namespace LokalHub.Api.Models;

public class Payment
{
    public int Id { get; set; }
    public int? InstallmentId { get; set; }
    public int? RentChargeId { get; set; }
    public DateOnly PaidAt { get; set; }
    public decimal Amount { get; set; }

    public Installment? Installment { get; set; }
    public RentCharge? RentCharge { get; set; }
}
