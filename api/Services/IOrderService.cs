using CounterPos.Api.DTOs;

namespace CounterPos.Api.Services;

public interface IOrderService
{
    Task<List<OrderDto>> GetAllAsync();
    Task<OrderDto> GetByIdAsync(int id);
    Task<OrderDto> CreateOrderAsync(CreateOrderRequest request);
}
