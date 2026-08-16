using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/Products")]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly APIResponse _response;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(ApplicationdbContext db, ILogger<ProductsController> logger)
        {
            _db = db;
            _response = new APIResponse();
            _logger = logger;
        }

        // GET /api/Products?category=electronics&isActive=true&standardUserId=xxx&limit=20
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetProducts(
            [FromQuery] string? category,
            [FromQuery] bool? isActive,
            [FromQuery] string? standardUserId,
            [FromQuery] string? sort,
            [FromQuery] int limit = 50)
        {
            try
            {
                var query = _db.Products.AsQueryable();

                if (!string.IsNullOrEmpty(category))
                    query = query.Where(p => p.Category.ToLower() == category.ToLower());

                if (isActive.HasValue)
                    query = query.Where(p => p.IsActive == isActive.Value);

                if (!string.IsNullOrEmpty(standardUserId))
                    query = query;

                // Sorting
                query = sort switch
                {
                    "price_asc" => query.OrderBy(p => p.Price),
                    "price_desc" => query.OrderByDescending(p => p.Price),
                    "-created_date" => query.OrderByDescending(p => p.CreatedDate),
                    _ => query.OrderByDescending(p => p.CreatedDate)
                };

                var products = await query.Take(limit).ToListAsync();

                var result = products.Select(p => MapToDTO(p)).ToList();

                _response.Result = result;
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching products");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // GET /api/Products/{id}
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(string id)
        {
            var product = await _db.Products.FindAsync(id);
            if (product == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Product not found");
                return NotFound(_response);
            }

            _response.Result = MapToDTO(product);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // POST /api/Products
        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> CreateProduct([FromBody] ProductCreateDTO dto)
        {
            if (!ModelState.IsValid)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                foreach (var e in ModelState.Values.SelectMany(v => v.Errors))
                    _response.ErrorMessages.Add(e.ErrorMessage);
                return BadRequest(_response);
            }

            var product = new Product
            {
                Title = dto.Title,
                Description = dto.Description,
                Price = dto.Price,
                Category = dto.Category,
                ImageUrl = dto.ImageUrl,
                Stock = dto.Stock,

                StandardUserName = dto.StandardUserName,
                IsActive = dto.IsActive,
                CreatedDate = DateTime.UtcNow
            };

            _db.Products.Add(product);
            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(product);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            return StatusCode(201, _response);
        }

        // PUT /api/Products/{id}
        [AllowAnonymous]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(string id, [FromBody] ProductUpdateDTO dto)
        {
            var product = await _db.Products.FindAsync(id);
            if (product == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Product not found");
                return NotFound(_response);
            }

            if (dto.Title != null) product.Title = dto.Title;
            if (dto.Description != null) product.Description = dto.Description;
            if (dto.Price.HasValue) product.Price = dto.Price.Value;
            if (dto.Category != null) product.Category = dto.Category;
            if (dto.ImageUrl != null) product.ImageUrl = dto.ImageUrl;
            if (dto.Stock.HasValue) product.Stock = dto.Stock.Value;
            if (dto.IsActive.HasValue) product.IsActive = dto.IsActive.Value;
            product.UpdatedDate = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(product);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // DELETE /api/Products/{id}
        [AllowAnonymous]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(string id)
        {
            var product = await _db.Products.FindAsync(id);
            if (product == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Product not found");
                return NotFound(_response);
            }

            _db.Products.Remove(product);
            await _db.SaveChangesAsync();

            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            _response.Result = "Product deleted successfully";
            return Ok(_response);
        }

        private static ProductResponseDTO MapToDTO(Product p) => new()
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            Price = p.Price,
            Category = p.Category,
            ImageUrl = p.ImageUrl,
            Stock = p.Stock,

            StandardUserName = p.StandardUserName,
            IsActive = p.IsActive,
            CreatedDate = p.CreatedDate,
            UpdatedDate = p.UpdatedDate
        };
    }
}

