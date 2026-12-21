using System.Security.Claims;
using LokalHub.Api.Dtos;
using LokalHub.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LokalHub.Api.Controllers;

[Route("api/tickets")]
public sealed class TicketsController(TicketService ticketService) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<TicketDto>>> GetAll([FromQuery] TicketFilter filter, CancellationToken ct)
    {
        var tickets = await ticketService.GetAllAsync(filter, ct);
        return Ok(tickets);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var result = await ticketService.GetByIdAsync(id, ct);
        return FromResult(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketRequest request, CancellationToken ct)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await ticketService.CreateAsync(request, currentUserId, ct);
        return FromResult(result, nameof(GetById), dto => new { id = dto.Id });
    }

    [HttpPost("{id:int}/assign")]
    public async Task<IActionResult> Assign(int id, [FromBody] AssignTicketRequest request, CancellationToken ct)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await ticketService.AssignAsync(id, request, currentUserId, ct);
        return FromResult(result);
    }

    [HttpPost("{id:int}/close")]
    public async Task<IActionResult> Close(int id, [FromBody] CloseTicketRequest request, CancellationToken ct)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await ticketService.CloseAsync(id, request, currentUserId, ct);
        return FromResult(result);
    }
}
