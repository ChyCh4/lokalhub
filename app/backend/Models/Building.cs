namespace LokalHub.Api.Models;

public class Building
{
    public int Id { get; set; }
    public int InvestmentId { get; set; }
    public string Code { get; set; } = string.Empty;

    public Investment Investment { get; set; } = null!;
    public List<Floor> Floors { get; set; } = [];
}
