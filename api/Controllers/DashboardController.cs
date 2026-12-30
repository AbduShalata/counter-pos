using CounterPos.Api.DTOs;
using CounterPos.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CounterPos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    [ProducesResponseType(typeof(DashboardSummaryDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<DashboardSummaryDto>> GetSummary([FromQuery] int utcOffsetMinutes = 0)
    {
        var summary = await _dashboardService.GetSummaryAsync(utcOffsetMinutes);
        return Ok(summary);
    }
}
