using CounterPos.Api.Data;
using CounterPos.Api.DTOs;
using CounterPos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CounterPos.Api.Services;

public class ProductService : IProductService
{
    private readonly AppDbContext _dbContext;

    public ProductService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<ProductDto>> GetAllAsync(string? search = null, string? category = null, string? stockStatus = null)
    {
        var query = _dbContext.Products.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var trimmedCategory = category.Trim();
            query = query.Where(p => p.Category == trimmedCategory);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(term) ||
                p.Sku.ToLower().Contains(term) ||
                p.Category.ToLower().Contains(term) ||
                p.Description.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(stockStatus))
        {
            var normalized = stockStatus.Trim().ToLowerInvariant();
            query = normalized switch
            {
                "out" or "out of stock" => query.Where(p => p.StockQuantity <= 0),
                "low" or "low stock" => query.Where(p => p.StockQuantity > 0 && p.StockQuantity <= p.LowStockThreshold),
                "attention" => query.Where(p => p.StockQuantity <= p.LowStockThreshold),
                "in" or "in stock" => query.Where(p => p.StockQuantity > p.LowStockThreshold),
                _ => query
            };
        }

        var products = await query
            .OrderBy(p => p.Category)
            .ThenBy(p => p.Name)
            .ToListAsync();

        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductDto> GetByIdAsync(int id)
    {
        var product = await _dbContext.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new NotFoundException($"Product with ID {id} was not found.");

        return MapToDto(product);
    }

    public async Task<ProductDto> CreateAsync(CreateProductRequest request)
    {
        var normalizedSku = request.Sku.Trim().ToUpperInvariant();
        var skuExists = await _dbContext.Products.AnyAsync(p => p.Sku.ToUpper() == normalizedSku);
        if (skuExists)
        {
            throw new ConflictException($"A product with SKU '{normalizedSku}' already exists.");
        }

        var now = DateTime.UtcNow;
        var product = new Product
        {
            Name = request.Name.Trim(),
            Sku = normalizedSku,
            Category = request.Category.Trim(),
            Description = request.Description.Trim(),
            Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero),
            StockQuantity = request.StockQuantity,
            LowStockThreshold = request.LowStockThreshold,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        _dbContext.Products.Add(product);
        await _dbContext.SaveChangesAsync();

        return MapToDto(product);
    }

    public async Task<ProductDto> UpdateAsync(int id, UpdateProductRequest request)
    {
        var product = await _dbContext.Products.FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new NotFoundException($"Product with ID {id} was not found.");

        var normalizedSku = request.Sku.Trim().ToUpperInvariant();
        var duplicateSku = await _dbContext.Products
            .AnyAsync(p => p.Id != id && p.Sku.ToUpper() == normalizedSku);

        if (duplicateSku)
        {
            throw new ConflictException($"Another product with SKU '{normalizedSku}' already exists.");
        }

        product.Name = request.Name.Trim();
        product.Sku = normalizedSku;
        product.Category = request.Category.Trim();
        product.Description = request.Description.Trim();
        product.Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero);
        product.StockQuantity = request.StockQuantity;
        product.LowStockThreshold = request.LowStockThreshold;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapToDto(product);
    }

    public async Task DeleteAsync(int id)
    {
        var product = await _dbContext.Products.FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new NotFoundException($"Product with ID {id} was not found.");

        _dbContext.Products.Remove(product);
        await _dbContext.SaveChangesAsync();
    }

    public static string ComputeStockStatus(Product product)
    {
        if (product.StockQuantity <= 0)
        {
            return "Out of Stock";
        }

        if (product.StockQuantity <= product.LowStockThreshold)
        {
            return "Low Stock";
        }

        return "In Stock";
    }

    private static ProductDto MapToDto(Product product) => new(
        product.Id,
        product.Name,
        product.Sku,
        product.Category,
        product.Description,
        product.Price,
        product.StockQuantity,
        product.LowStockThreshold,
        ComputeStockStatus(product),
        product.CreatedAtUtc,
        product.UpdatedAtUtc
    );
}
