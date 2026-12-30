using System.ComponentModel.DataAnnotations;

namespace CounterPos.Api.DTOs;

public record OrderItemDto(
    int Id,
    int? ProductId,
    string ProductName,
    string ProductSku,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal
);

public record OrderDto(
    int Id,
    string OrderNumber,
    DateTime CreatedAtUtc,
    string PaymentMethod,
    decimal Subtotal,
    decimal TaxRate,
    decimal TaxAmount,
    decimal TotalAmount,
    int TotalItems,
    List<OrderItemDto> Items
);

public class CreateOrderRequest
{
    [Required]
    [StringLength(30)]
    public string PaymentMethod { get; set; } = "Card";

    [Required]
    [MinLength(1, ErrorMessage = "An order must contain at least one item.")]
    public List<CreateOrderItemRequest> Items { get; set; } = new();
}

public class CreateOrderItemRequest
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    [Range(1, 10000)]
    public int Quantity { get; set; }
}
