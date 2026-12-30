using System.ComponentModel.DataAnnotations;

namespace CounterPos.Api.DTOs;

public record ProductDto(
    int Id,
    string Name,
    string Sku,
    string Category,
    string Description,
    decimal Price,
    int StockQuantity,
    int LowStockThreshold,
    string StockStatus,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc
);

public class CreateProductRequest
{
    [Required]
    [StringLength(120, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(32, MinimumLength = 2)]
    public string Sku { get; set; } = string.Empty;

    [Required]
    [StringLength(60, MinimumLength = 2)]
    public string Category { get; set; } = string.Empty;

    [StringLength(280)]
    public string Description { get; set; } = string.Empty;

    [Range(0.01, 100000)]
    public decimal Price { get; set; }

    [Range(0, 100000)]
    public int StockQuantity { get; set; }

    [Range(0, 10000)]
    public int LowStockThreshold { get; set; } = 5;
}

public class UpdateProductRequest
{
    [Required]
    [StringLength(120, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(32, MinimumLength = 2)]
    public string Sku { get; set; } = string.Empty;

    [Required]
    [StringLength(60, MinimumLength = 2)]
    public string Category { get; set; } = string.Empty;

    [StringLength(280)]
    public string Description { get; set; } = string.Empty;

    [Range(0.01, 100000)]
    public decimal Price { get; set; }

    [Range(0, 100000)]
    public int StockQuantity { get; set; }

    [Range(0, 10000)]
    public int LowStockThreshold { get; set; } = 5;
}
