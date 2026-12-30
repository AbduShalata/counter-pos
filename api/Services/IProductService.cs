using CounterPos.Api.DTOs;

namespace CounterPos.Api.Services;

public interface IProductService
{
    Task<List<ProductDto>> GetAllAsync(string? search = null, string? category = null, string? stockStatus = null);
    Task<ProductDto> GetByIdAsync(int id);
    Task<ProductDto> CreateAsync(CreateProductRequest request);
    Task<ProductDto> UpdateAsync(int id, UpdateProductRequest request);
    Task DeleteAsync(int id);
}
