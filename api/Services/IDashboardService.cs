using CounterPos.Api.DTOs;

namespace CounterPos.Api.Services;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(int utcOffsetMinutes = 0);
}
