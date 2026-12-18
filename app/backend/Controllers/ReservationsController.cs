using System.Security.Claims;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models.Enums;
using LokalHub.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LokalHub.Api.Controllers;

// TODO (LH-17): [Authorize(Roles = "Administrator,Zarząd,Kierownik sprzedaży,Handlowiec")]
[Route("api/reservations")]
public sealed class ReservationsController(ReservationService reservationService) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ReservationDto>>> GetAll(
        [FromQuery] ReservationStatus? status,
        [FromQuery] int? unitId,
        [FromQuery] int? clientId,
        CancellationToken ct)
    {
        var reservations = await reservationService.GetAllAsync(status, unitId, clientId, ct);
        return Ok(reservations);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var result = await reservationService.GetByIdAsync(id, ct);
        return FromResult(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReservationRequest request, CancellationToken ct)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await reservationService.CreateAsync(request, currentUserId, ct);
        return FromResult(result, nameof(GetById), dto => new { id = dto.Id });
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken ct)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await reservationService.CancelAsync(id, currentUserId, ct);
        return FromResult(result);
    }
}
