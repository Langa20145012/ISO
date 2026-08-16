using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using POS.API.Application.BeckEnd.Models.DTO;
using POS.API.Application.BeckEnd.Messaging.Management.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json;

namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/Orders")]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationdbContext _db;
        private readonly APIResponse _response;
        private readonly ILogger<OrdersController> _logger;
        private readonly IEmailSender _emailSender;

        public OrdersController(ApplicationdbContext db, ILogger<OrdersController> logger, IEmailSender emailSender)
        {
            _db = db;
            _response = new APIResponse();
            _logger = logger;
            _emailSender = emailSender;
        }

        // GET /api/Orders?consultantId=xxx&standardUserId=xxx&status=pending&limit=50
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetOrders(
            [FromQuery] string? consultantId,
            [FromQuery] string? standardUserId,
            [FromQuery] string? status,
            [FromQuery] string? deliveryAgentId,
            [FromQuery] int limit = 50)
        {
            try
            {
                var query = _db.Orders.AsQueryable();

                if (!string.IsNullOrEmpty(consultantId))
                    query = query.Where(o => o.ConsultantId == consultantId);

                if (!string.IsNullOrEmpty(standardUserId))
                    query = query;

                if (!string.IsNullOrEmpty(status))
                    query = query.Where(o => o.Status == status);

                if (!string.IsNullOrEmpty(deliveryAgentId))
                    query = query.Where(o => o.DeliveryAgentId == deliveryAgentId);

                var orders = await query
                    .OrderByDescending(o => o.CreatedDate)
                    .Take(limit)
                    .ToListAsync();

                _response.Result = orders.Select(MapToDTO).ToList();
                _response.IsSuccess = true;
                _response.StatusCode = HttpStatusCode.OK;
                return Ok(_response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching orders");
                _response.IsSuccess = false;
                _response.ErrorMessages.Add(ex.Message);
                _response.StatusCode = HttpStatusCode.InternalServerError;
                return StatusCode(500, _response);
            }
        }

        // GET /api/Orders/{id}
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(string id)
        {
            var order = await _db.Orders.FindAsync(id);
            if (order == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Order not found");
                return NotFound(_response);
            }

            _response.Result = MapToDTO(order);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // POST /api/Orders
        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] OrderCreateDTO dto)
        {
            if (!ModelState.IsValid || dto.Items == null || dto.Items.Count == 0)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                foreach (var e in ModelState.Values.SelectMany(v => v.Errors))
                    _response.ErrorMessages.Add(e.ErrorMessage);
                if (dto.Items == null || dto.Items.Count == 0)
                    _response.ErrorMessages.Add("Order must contain at least one item.");
                return BadRequest(_response);
            }

            var totalAmount = dto.Items.Sum(i => i.UnitPrice * i.Quantity);

            var order = new Order
            {
                ConsultantId = dto.ConsultantId,
                ConsultantName = dto.ConsultantName,
                ConsultantEmail = dto.ConsultantEmail,
                ItemsJson = JsonSerializer.Serialize(dto.Items),
                TotalAmount = totalAmount,
                Status = "pending",

                DeliveryAddress = dto.DeliveryAddress,
                PaymentMethod = dto.PaymentMethod,
                PaymentStatus = "unpaid",
                CreatedDate = DateTime.UtcNow
            };

            _db.Orders.Add(order);

            // Reduce stock for each product ordered
            foreach (var item in dto.Items)
            {
                var product = await _db.Products.FindAsync(item.ProductId);
                if (product != null && product.Stock >= item.Quantity)
                {
                    product.Stock -= item.Quantity;
                }
            }

            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(order);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.Created;
            return StatusCode(201, _response);
        }

        // PUT /api/Orders/{id}
        [AllowAnonymous]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOrder(string id, [FromBody] OrderUpdateDTO dto)
        {
            var order = await _db.Orders.FindAsync(id);
            if (order == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Order not found");
                return NotFound(_response);
            }

            if (dto.Status != null) order.Status = dto.Status;
            if (dto.DeliveryAgentId != null) order.DeliveryAgentId = dto.DeliveryAgentId;
            if (dto.DeliveryAgentName != null) order.DeliveryAgentName = dto.DeliveryAgentName;
            if (dto.PaymentStatus != null) order.PaymentStatus = dto.PaymentStatus;
            order.UpdatedDate = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(order);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // POST /api/Orders/{id}/initiate-delivery
        // Generates a 6-digit confirmation code, saves it on the order, and e-mails it to the client.
        [AllowAnonymous]
        [HttpPost("{id}/initiate-delivery")]
        public async Task<IActionResult> InitiateDelivery(string id)
        {
            var order = await _db.Orders.FindAsync(id);
            if (order == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Order not found");
                return NotFound(_response);
            }

            if (order.Status == "delivered" || order.Status == "cancelled")
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add($"Order is already {order.Status}.");
                return BadRequest(_response);
            }

            // Generate a 6-digit numeric code
            var rng = new Random();
            var code = rng.Next(100000, 999999).ToString();

            order.DeliveryConfirmationCode = code;
            order.DeliveryCodeExpiration = DateTime.UtcNow.AddMinutes(30);
            order.UpdatedDate = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            // Send the code to the client via the SMTP email sender
            try
            {
                var emailBody =
                    $"Hello {order.ConsultantName},\n\n" +
                    $"Your delivery person is at your door!\n\n" +
                    $"Please share the following confirmation code with them to complete your delivery:\n\n" +
                    $"ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒâ€šÃ‚Â Delivery Code: {code}\n\n" +
                    $"This code expires in 30 minutes.\n\n" +
                    $"Order: #{order.Id[..Math.Min(8, order.Id.Length)]}\n" +
                    $"Total: R{order.TotalAmount:N2}\n\n" +
                    "If you did not request this, please contact support immediately.\n\n" +
                    "Best Regards,\nPOS Team";

                await _emailSender.SendEmailAsync(order.ConsultantEmail, $"Delivery Confirmation Code - Order #{order.Id[..Math.Min(8, order.Id.Length)]}", emailBody);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to send delivery confirmation email to {Email} via SMTP.", order.ConsultantEmail);
                // Non-fatal ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â code is still stored, delivery person can proceed
            }

            _response.Result = new { orderId = order.Id, message = $"Confirmation code generated and sent to {order.ConsultantEmail}" };
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // POST /api/Orders/{id}/confirm-delivery
        // Validates the code and marks the order as delivered.
        [AllowAnonymous]
        [HttpPost("{id}/confirm-delivery")]
        public async Task<IActionResult> ConfirmDelivery(string id, [FromBody] ConfirmDeliveryRequestDTO dto)
        {
            var order = await _db.Orders.FindAsync(id);
            if (order == null)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.NotFound;
                _response.ErrorMessages.Add("Order not found");
                return NotFound(_response);
            }

            if (order.Status == "delivered")
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Order is already delivered.");
                return BadRequest(_response);
            }

            if (string.IsNullOrEmpty(order.DeliveryConfirmationCode))
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("No delivery code has been generated for this order. Please initiate delivery first.");
                return BadRequest(_response);
            }

            if (order.DeliveryCodeExpiration.HasValue && order.DeliveryCodeExpiration.Value < DateTime.UtcNow)
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("The delivery confirmation code has expired. Please generate a new one.");
                return BadRequest(_response);
            }

            if (order.DeliveryConfirmationCode != dto.Code?.Trim())
            {
                _response.IsSuccess = false;
                _response.StatusCode = HttpStatusCode.BadRequest;
                _response.ErrorMessages.Add("Invalid confirmation code. Please check the code and try again.");
                return BadRequest(_response);
            }

            // Code matches ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â mark as delivered and clear code
            order.Status = "delivered";
            order.DeliveryConfirmationCode = null;
            order.DeliveryCodeExpiration = null;
            if (!string.IsNullOrEmpty(dto.DeliveryAgentId))
            {
                order.DeliveryAgentId = dto.DeliveryAgentId;
                order.DeliveryAgentName = dto.DeliveryAgentName;
            }
            order.UpdatedDate = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            _response.Result = MapToDTO(order);
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        private static OrderResponseDTO MapToDTO(Order o)
        {
            List<OrderItemDTO> items = new();
            try
            {
                items = JsonSerializer.Deserialize<List<OrderItemDTO>>(o.ItemsJson) ?? new();
            }
            catch { /* ignore malformed json */ }

            return new OrderResponseDTO
            {
                Id = o.Id,
                ConsultantId = o.ConsultantId,
                ConsultantName = o.ConsultantName,
                ConsultantEmail = o.ConsultantEmail,
                Items = items,
                TotalAmount = o.TotalAmount,
                Status = o.Status,
                DeliveryAgentId = o.DeliveryAgentId,
                DeliveryAgentName = o.DeliveryAgentName,
                DeliveryAddress = o.DeliveryAddress,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,

                CreatedDate = o.CreatedDate,
                UpdatedDate = o.UpdatedDate,
                HasPendingDeliveryCode = !string.IsNullOrEmpty(o.DeliveryConfirmationCode)
                    && (o.DeliveryCodeExpiration == null || o.DeliveryCodeExpiration > DateTime.UtcNow)
            };
        }
    }
}

