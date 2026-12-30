using CounterPos.Api.Data;
using CounterPos.Api.DTOs;
using CounterPos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CounterPos.Api.Services;

public class OrderService : IOrderService
{
    private readonly AppDbContext _dbContext;
    private readonly decimal _taxRate;

    public OrderService(AppDbContext dbContext, IConfiguration configuration)
    {
        _dbContext = dbContext;
        _taxRate = configuration.GetValue<decimal?>("PosSettings:TaxRate") ?? DbSeeder.DefaultTaxRate;
    }

    public async Task<List<OrderDto>> GetAllAsync()
    {
        var orders = await _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAtUtc)
            .ToListAsync();

        return orders.Select(MapToDto).ToList();
    }

    public async Task<OrderDto> GetByIdAsync(int id)
    {
        var order = await _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id)
            ?? throw new NotFoundException($"Order with ID {id} was not found.");

        return MapToDto(order);
    }

    public async Task<OrderDto> CreateOrderAsync(CreateOrderRequest request)
    {
        if (request.Items == null || request.Items.Count == 0)
        {
            throw new BusinessValidationException("Cannot complete an order with an empty cart.");
        }

        // Consolidate duplicate product lines if any were submitted
        var groupedItems = request.Items
            .GroupBy(i => i.ProductId)
            .Select(g => new { ProductId = g.Key, Quantity = g.Sum(x => x.Quantity) })
            .ToList();

        if (groupedItems.Any(i => i.Quantity <= 0))
        {
            throw new BusinessValidationException("All item quantities must be at least 1.");
        }

        var normalizedPayment = string.IsNullOrWhiteSpace(request.PaymentMethod)
            ? "Card"
            : request.PaymentMethod.Trim();

        await using var transaction = await _dbContext.Database.BeginTransactionAsync();

        var productIds = groupedItems.Select(i => i.ProductId).ToList();
        var products = await _dbContext.Products
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        var orderItems = new List<OrderItem>();
        var now = DateTime.UtcNow;

        foreach (var item in groupedItems)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
            {
                throw new NotFoundException($"Product with ID {item.ProductId} no longer exists.");
            }

            if (product.StockQuantity < item.Quantity)
            {
                throw new BusinessValidationException(
                    $"Insufficient stock for '{product.Name}' ({product.Sku}). Requested {item.Quantity}, available {product.StockQuantity}.");
            }

            product.StockQuantity -= item.Quantity;
            product.UpdatedAtUtc = now;

            var lineTotal = Math.Round(product.Price * item.Quantity, 2, MidpointRounding.AwayFromZero);

            orderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                ProductSku = product.Sku,
                UnitPrice = product.Price,
                Quantity = item.Quantity,
                LineTotal = lineTotal
            });
        }

        var subtotal = orderItems.Sum(i => i.LineTotal);
        var taxAmount = Math.Round(subtotal * _taxRate, 2, MidpointRounding.AwayFromZero);
        var totalAmount = subtotal + taxAmount;

        var nextSequence = (await _dbContext.Orders.CountAsync()) + 1001;
        var orderNumber = $"CP-{now:yyyyMMdd}-{nextSequence}";

        // Ensure uniqueness even if orders were removed or seeded concurrently
        while (await _dbContext.Orders.AnyAsync(o => o.OrderNumber == orderNumber))
        {
            nextSequence++;
            orderNumber = $"CP-{now:yyyyMMdd}-{nextSequence}";
        }

        var order = new Order
        {
            OrderNumber = orderNumber,
            CreatedAtUtc = now,
            PaymentMethod = normalizedPayment,
            Subtotal = subtotal,
            TaxRate = _taxRate,
            TaxAmount = taxAmount,
            TotalAmount = totalAmount,
            Items = orderItems
        };

        _dbContext.Orders.Add(order);
        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        return MapToDto(order);
    }

    private static OrderDto MapToDto(Order order) => new(
        order.Id,
        order.OrderNumber,
        order.CreatedAtUtc,
        order.PaymentMethod,
        order.Subtotal,
        order.TaxRate,
        order.TaxAmount,
        order.TotalAmount,
        order.Items.Sum(i => i.Quantity),
        order.Items.Select(i => new OrderItemDto(
            i.Id,
            i.ProductId,
            i.ProductName,
            i.ProductSku,
            i.UnitPrice,
            i.Quantity,
            i.LineTotal
        )).ToList()
    );
}
