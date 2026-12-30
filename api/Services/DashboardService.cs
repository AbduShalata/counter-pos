using CounterPos.Api.Data;
using CounterPos.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace CounterPos.Api.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _dbContext;
    private readonly decimal _taxRate;

    public DashboardService(AppDbContext dbContext, IConfiguration configuration)
    {
        _dbContext = dbContext;
        _taxRate = configuration.GetValue<decimal?>("PosSettings:TaxRate") ?? DbSeeder.DefaultTaxRate;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(int utcOffsetMinutes = 0)
    {
        // Clamp offset to valid UTC range (-14h to +14h)
        var clampedOffset = Math.Clamp(utcOffsetMinutes, -840, 840);
        var localNow = DateTime.UtcNow.AddMinutes(-clampedOffset);
        var startOfLocalDayUtc = DateTime.SpecifyKind(localNow.Date, DateTimeKind.Utc).AddMinutes(clampedOffset);
        var endOfLocalDayUtc = startOfLocalDayUtc.AddDays(1);

        var orders = await _dbContext.Orders
            .AsNoTracking()
            .Select(o => new { o.CreatedAtUtc, o.TotalAmount })
            .ToListAsync();

        var todaysOrders = orders
            .Where(o => o.CreatedAtUtc >= startOfLocalDayUtc && o.CreatedAtUtc < endOfLocalDayUtc)
            .ToList();

        var todaysSales = todaysOrders.Sum(o => o.TotalAmount);
        var todaysOrderCount = todaysOrders.Count;
        var totalOrders = orders.Count;
        var totalRevenue = orders.Sum(o => o.TotalAmount);
        var averageOrderValue = totalOrders > 0
            ? Math.Round(totalRevenue / totalOrders, 2, MidpointRounding.AwayFromZero)
            : 0m;

        var products = await _dbContext.Products
            .AsNoTracking()
            .Select(p => new { p.StockQuantity, p.LowStockThreshold })
            .ToListAsync();

        var outOfStockCount = products.Count(p => p.StockQuantity <= 0);
        var lowStockCount = products.Count(p => p.StockQuantity <= p.LowStockThreshold);

        return new DashboardSummaryDto(
            TodaysSales: todaysSales,
            TodaysOrderCount: todaysOrderCount,
            TotalOrders: totalOrders,
            TotalRevenue: totalRevenue,
            AverageOrderValue: averageOrderValue,
            LowStockItemCount: lowStockCount,
            OutOfStockItemCount: outOfStockCount,
            TotalProducts: products.Count,
            TaxRate: _taxRate
        );
    }
}
