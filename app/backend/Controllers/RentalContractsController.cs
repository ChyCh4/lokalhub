using LokalHub.Api.Dtos;
using LokalHub.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace LokalHub.Api.Controllers;

[RentalAccess]
[Route("api/rental-contracts")]
public sealed class RentalContractsController(RentalContractService service)
    : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct, int? unitId = null, int? clientId = null,
        bool ending = false, bool overdue = false)
        => Ok(await service.ListAsync(unitId, clientId, ending, overdue, ct));

    [HttpGet("tenants/{clientId:int}")]
    public async Task<IActionResult> Tenant(int clientId, CancellationToken ct)
        => FromResult(await service.TenantAsync(clientId, ct));

    [HttpGet("options")]
    public async Task<IActionResult> Options(CancellationToken ct) => Ok(await service.OptionsAsync(User.IsInRole("Administrator") || User.IsInRole("Opiekun najmu"), ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id, CancellationToken ct)
        => FromResult(await service.GetAsync(id, ct));

    [HttpPost]
    public async Task<IActionResult> Create(CreateRental request, CancellationToken ct)
        => FromResult(await service.CreateAsync(request, ct), nameof(Get), id => new { id });

    [HttpPost("{id:int}/extend")]
    public async Task<IActionResult> Extend(int id, ExtendRental request, CancellationToken ct)
        => FromResult(await service.ChangeAsync(id, request.ExpectedEndDate, request, ct));

    [HttpPost("{id:int}/end")]
    public async Task<IActionResult> End(int id, EndRental request, CancellationToken ct)
        => FromResult(await service.ChangeAsync(id, request.ExpectedEndDate, null, ct));
}

internal sealed class RentalAccessAttribute : Attribute, IAuthorizationFilter
{
    // LH-17 supplies the authenticated principal. Never expose tenant data without it.
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;
        if (user.Identity?.IsAuthenticated != true)
            context.Result = new UnauthorizedResult();
        else if (!user.IsInRole("Administrator") && !user.IsInRole("Opiekun najmu")
            && !(HttpMethods.IsGet(context.HttpContext.Request.Method) && user.IsInRole("Zarząd")))
            context.Result = new StatusCodeResult(403);
    }
}
