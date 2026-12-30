using CounterPos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CounterPos.Api.Data;

public static class DbSeeder
{
    public const decimal DefaultTaxRate = 0.08m;

    public static async Task SeedAsync(AppDbContext dbContext)
    {
        await dbContext.Database.EnsureCreatedAsync();

        if (await dbContext.Products.AnyAsync())
        {
            return;
        }

        var now = DateTime.UtcNow;

        var products = new List<Product>
        {
            new()
            {
                Name = "Single-Origin Pour Over",
                Sku = "COF-001",
                Category = "Coffee & Espresso",
                Description = "Washed Ethiopian roast brewed to order with bright citrus notes.",
                Price = 4.75m,
                StockQuantity = 32,
                LowStockThreshold = 8,
                CreatedAtUtc = now.AddDays(-14),
                UpdatedAtUtc = now.AddDays(-1)
            },
            new()
            {
                Name = "Oat Milk Cortado",
                Sku = "COF-002",
                Category = "Coffee & Espresso",
                Description = "Equal parts double espresso and silky steamed barista oat milk.",
                Price = 5.25m,
                StockQuantity = 26,
                LowStockThreshold = 8,
                CreatedAtUtc = now.AddDays(-14),
                UpdatedAtUtc = now.AddDays(-1)
            },
            new()
            {
                Name = "Double Espresso",
                Sku = "COF-003",
                Category = "Coffee & Espresso",
                Description = "Rich, balanced house blend pulled with velvety crema.",
                Price = 3.50m,
                StockQuantity = 45,
                LowStockThreshold = 10,
                CreatedAtUtc = now.AddDays(-14),
                UpdatedAtUtc = now.AddDays(-2)
            },
            new()
            {
                Name = "Vanilla Cold Brew",
                Sku = "CLD-001",
                Category = "Cold Drinks",
                Description = "18-hour cold-steeped concentrate finished with Madagascar vanilla.",
                Price = 5.50m,
                StockQuantity = 18,
                LowStockThreshold = 6,
                CreatedAtUtc = now.AddDays(-12),
                UpdatedAtUtc = now.AddDays(-1)
            },
            new()
            {
                Name = "Ceremonial Iced Matcha",
                Sku = "CLD-002",
                Category = "Cold Drinks",
                Description = "Stone-ground Uji matcha hand-whisked over ice and cold milk.",
                Price = 6.00m,
                StockQuantity = 4,
                LowStockThreshold = 6,
                CreatedAtUtc = now.AddDays(-10),
                UpdatedAtUtc = now.AddHours(-3)
            },
            new()
            {
                Name = "Sparkling Yuzu Lemonade",
                Sku = "CLD-003",
                Category = "Cold Drinks",
                Description = "Crisp Japanese yuzu juice topped with chilled sparkling mineral water.",
                Price = 4.50m,
                StockQuantity = 16,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-10),
                UpdatedAtUtc = now.AddDays(-1)
            },
            new()
            {
                Name = "Butter Croissant",
                Sku = "BAK-001",
                Category = "Bakery",
                Description = "Flaky laminated French butter pastry baked fresh every morning.",
                Price = 4.25m,
                StockQuantity = 12,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-9),
                UpdatedAtUtc = now.AddHours(-2)
            },
            new()
            {
                Name = "Cardamom Morning Bun",
                Sku = "BAK-002",
                Category = "Bakery",
                Description = "Twisted brioche dough dusted with freshly ground green cardamom sugar.",
                Price = 4.75m,
                StockQuantity = 3,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-9),
                UpdatedAtUtc = now.AddHours(-1)
            },
            new()
            {
                Name = "Almond Financier",
                Sku = "BAK-003",
                Category = "Bakery",
                Description = "Brown-butter almond tea cake with crisp golden edges.",
                Price = 3.75m,
                StockQuantity = 0,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-8),
                UpdatedAtUtc = now.AddHours(-4)
            },
            new()
            {
                Name = "House Espresso Beans (250g)",
                Sku = "PNT-001",
                Category = "Pantry & Goods",
                Description = "Whole-bean medium roast with dark chocolate and toasted hazelnut notes.",
                Price = 16.50m,
                StockQuantity = 14,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-7),
                UpdatedAtUtc = now.AddDays(-2)
            },
            new()
            {
                Name = "Ceramic Keep Cup (12oz)",
                Sku = "PNT-002",
                Category = "Pantry & Goods",
                Description = "Matte-glazed reusable stoneware cup with heat-resistant silicone lid.",
                Price = 22.00m,
                StockQuantity = 5,
                LowStockThreshold = 5,
                CreatedAtUtc = now.AddDays(-6),
                UpdatedAtUtc = now.AddDays(-1)
            },
            new()
            {
                Name = "Raw Clover Honey Jar",
                Sku = "PNT-003",
                Category = "Pantry & Goods",
                Description = "Small-batch unfiltered floral honey in an 8oz glass jar.",
                Price = 12.00m,
                StockQuantity = 9,
                LowStockThreshold = 4,
                CreatedAtUtc = now.AddDays(-5),
                UpdatedAtUtc = now.AddDays(-1)
            }
        };

        await dbContext.Products.AddRangeAsync(products);
        await dbContext.SaveChangesAsync();

        var bySku = products.ToDictionary(p => p.Sku);

        var seedOrders = new List<Order>
        {
            BuildSeedOrder(
                orderNumber: $"CP-{now.AddDays(-2):yyyyMMdd}-1001",
                createdAtUtc: now.AddDays(-2).AddHours(-3),
                paymentMethod: "Card",
                lines: new[]
                {
                    (bySku["PNT-001"], 1),
                    (bySku["COF-002"], 2),
                    (bySku["BAK-001"], 2)
                }),
            BuildSeedOrder(
                orderNumber: $"CP-{now.AddDays(-1):yyyyMMdd}-1002",
                createdAtUtc: now.AddDays(-1).AddHours(-5),
                paymentMethod: "Cash",
                lines: new[]
                {
                    (bySku["CLD-001"], 2),
                    (bySku["BAK-002"], 1),
                    (bySku["CLD-003"], 1)
                }),
            BuildSeedOrder(
                orderNumber: $"CP-{now:yyyyMMdd}-1003",
                createdAtUtc: now.AddMinutes(-55),
                paymentMethod: "Card",
                lines: new[]
                {
                    (bySku["PNT-002"], 1),
                    (bySku["COF-001"], 2),
                    (bySku["BAK-001"], 1)
                }),
            BuildSeedOrder(
                orderNumber: $"CP-{now:yyyyMMdd}-1004",
                createdAtUtc: now.AddMinutes(-18),
                paymentMethod: "Card",
                lines: new[]
                {
                    (bySku["CLD-002"], 2),
                    (bySku["COF-003"], 1),
                    (bySku["PNT-003"], 1)
                })
        };

        await dbContext.Orders.AddRangeAsync(seedOrders);
        await dbContext.SaveChangesAsync();
    }

    private static Order BuildSeedOrder(
        string orderNumber,
        DateTime createdAtUtc,
        string paymentMethod,
        IEnumerable<(Product Product, int Quantity)> lines)
    {
        var items = lines.Select(line => new OrderItem
        {
            ProductId = line.Product.Id,
            ProductName = line.Product.Name,
            ProductSku = line.Product.Sku,
            UnitPrice = line.Product.Price,
            Quantity = line.Quantity,
            LineTotal = Math.Round(line.Product.Price * line.Quantity, 2, MidpointRounding.AwayFromZero)
        }).ToList();

        var subtotal = items.Sum(i => i.LineTotal);
        var taxAmount = Math.Round(subtotal * DefaultTaxRate, 2, MidpointRounding.AwayFromZero);
        var totalAmount = subtotal + taxAmount;

        return new Order
        {
            OrderNumber = orderNumber,
            CreatedAtUtc = createdAtUtc,
            PaymentMethod = paymentMethod,
            Subtotal = subtotal,
            TaxRate = DefaultTaxRate,
            TaxAmount = taxAmount,
            TotalAmount = totalAmount,
            Items = items
        };
    }
}
