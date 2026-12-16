using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Installment
{
    public int Id { get; set; }
    public int SaleContractId { get; set; }
    public string Stage { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateOnly DueDate { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    public SaleContract SaleContract { get; set; } = null!;
    public List<Payment> Payments { get; set; } = [];
}
