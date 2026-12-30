namespace CounterPos.Api.DTOs;

public record ApiErrorResponse(
    string Message,
    int StatusCode,
    IDictionary<string, string[]>? Errors = null
);

public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}

public class BusinessValidationException : Exception
{
    public BusinessValidationException(string message) : base(message) { }
}

public class ConflictException : Exception
{
    public ConflictException(string message) : base(message) { }
}
