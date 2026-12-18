using LokalHub.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LokalHub.Api.Controllers;

/// <summary>
/// Base controller providing consistent ProblemDetails responses from service results.
/// </summary>
[ApiController]
public abstract class ApiControllerBase : ControllerBase
{
    protected IActionResult FromResult<T>(
        ServiceResult<T> result,
        string? createdActionName = null,
        Func<T, object>? routeValuesFactory = null)
    {
        if (!result.IsSuccess)
        {
            return Problem(
                statusCode: result.StatusCode,
                detail: result.ErrorDetail);
        }

        if (result.StatusCode == StatusCodes.Status201Created && createdActionName is not null && result.Value is not null)
        {
            var routeValues = routeValuesFactory?.Invoke(result.Value);
            return CreatedAtAction(createdActionName, routeValues, result.Value);
        }

        return Ok(result.Value);
    }
}
