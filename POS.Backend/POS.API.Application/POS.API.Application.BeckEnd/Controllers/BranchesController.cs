using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace POS.API.Application.BeckEnd.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BranchesController : ControllerBase
    {
        private readonly ApplicationdbContext _context;

        public BranchesController(ApplicationdbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetBranches()
        {
            var branches = await _context.Branches
                .Select(b => new
                {
                    id = b.BranchId,
                    name = b.Name,
                    location = b.Location
                })
                .ToListAsync();

            return Ok(branches);
        }

        [HttpPost]
        public async Task<IActionResult> CreateBranch([FromBody] BranchDto dto)
        {
            var branch = new Branch
            {
                BranchId = Guid.NewGuid(),
                Name = dto.Name,
                Location = dto.Location
            };

            _context.Branches.Add(branch);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetBranches), new { id = branch.BranchId }, branch);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBranch(Guid id, [FromBody] BranchDto dto)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null) return NotFound();

            branch.Name = dto.Name;
            branch.Location = dto.Location;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBranch(Guid id)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null) return NotFound();

            _context.Branches.Remove(branch);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    public class BranchDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Location { get; set; }
    }
}

