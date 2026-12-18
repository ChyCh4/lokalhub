namespace LokalHub.Api.Services;

/// <summary>
/// Represents the outcome of a service operation with an HTTP status code and optional Polish error detail.
/// </summary>
public sealed record ServiceResult<T>(bool IsSuccess, int StatusCode, T? Value, string? ErrorDetail)
{
    public static ServiceResult<T> Ok(T value) => new(true, StatusCodes.Status200OK, value, null);

    public static ServiceResult<T> Created(T value) => new(true, StatusCodes.Status201Created, value, null);

    public static ServiceResult<T> BadRequest(string detail) => new(false, StatusCodes.Status400BadRequest, default, detail);

    public static ServiceResult<T> NotFound(string detail) => new(false, StatusCodes.Status404NotFound, default, detail);

    public static ServiceResult<T> Conflict(string detail) => new(false, StatusCodes.Status409Conflict, default, detail);
}
