using LokalHub.Api.Dtos;
using LokalHub.Api.Models.Enums;
using LokalHub.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LokalHub.Api.Controllers;

// TODO (LH-17): [Authorize(Roles = "Administrator,Zarząd,Kierownik sprzedaży,Handlowiec")]
[Route("api/clients")]
public sealed class ClientsController(ClientService clientService) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ClientDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] ClientKind? kind,
        CancellationToken ct)
    {
        var clients = await clientService.GetAllAsync(search, kind, ct);
        return Ok(clients);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var result = await clientService.GetByIdAsync(id, ct);
        return FromResult(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateClientRequest request, CancellationToken ct)
    {
        var result = await clientService.CreateAsync(request, ct);
        return FromResult(result, nameof(GetById), dto => new { id = dto.Id });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateClientRequest request, CancellationToken ct)
    {
        var result = await clientService.UpdateAsync(id, request, ct);
        return FromResult(result);
    }
}
