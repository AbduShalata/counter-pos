namespace CounterPos.Api.DTOs;

public record DashboardSummaryDto(
    decimal TodaysSales,
    int TodaysOrderCount,
    int TotalOrders,
    decimal TotalRevenue,
    decimal AverageOrderValue,
    int LowStockItemCount,
    int OutOfStockItemCount,
    int TotalProducts,
    decimal TaxRate
);
