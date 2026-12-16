using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class RentCharge
{
    public int Id { get; set; }
    public int RentalContractId { get; set; }
    public string Period { get; set; } = string.Empty;
    public decimal Rent { get; set; }
    public decimal Utilities { get; set; }
    public DateOnly DueDate { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    public RentalContract RentalContract { get; set; } = null!;
    public List<Payment> Payments { get; set; } = [];
}
