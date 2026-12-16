using LokalHub.Api.Models.Enums;

namespace LokalHub.Api.Models;

public class Client
{
    public int Id { get; set; }
    public ClientKind Kind { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? CompanyName { get; set; }
    public string? TaxId { get; set; }
    public string? Pesel { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? UserId { get; set; }

    public AppUser? User { get; set; }
    public List<Reservation> Reservations { get; set; } = [];
    public List<SaleContract> SaleContracts { get; set; } = [];
    public List<RentalContract> RentalContracts { get; set; } = [];
}
