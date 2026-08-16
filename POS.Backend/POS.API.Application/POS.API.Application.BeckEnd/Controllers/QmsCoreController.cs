using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;
using System.Net;
using System.Threading.Tasks;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QmsCoreController : ControllerBase
    {
        private readonly ApplicationdbContext _context;
        private APIResponse _response;

        public QmsCoreController(ApplicationdbContext context)
        {
            _context = context;
            _response = new APIResponse();
        }

        // ======================= POLICIES =======================
        [HttpGet("policies")]
        public async Task<IActionResult> GetPolicies()
        {
            var policies = await _context.QmsPolicies.ToListAsync();
            _response.Result = policies;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("policies")]
        public async Task<IActionResult> CreatePolicy([FromBody] QmsPolicy policy)
        {
            _context.QmsPolicies.Add(policy);
            await _context.SaveChangesAsync();
            _response.Result = policy;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("policies/{id}")]
        public async Task<IActionResult> UpdatePolicy(int id, [FromBody] QmsPolicy policy)
        {
            if (id != policy.Id) return BadRequest();
            _context.Entry(policy).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = policy;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("policies/{id}")]
        public async Task<IActionResult> DeletePolicy(int id)
        {
            var policy = await _context.QmsPolicies.FindAsync(id);
            if (policy == null) return NotFound();
            _context.QmsPolicies.Remove(policy);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= OBJECTIVES =======================
        [HttpGet("objectives")]
        public async Task<IActionResult> GetObjectives()
        {
            var objectives = await _context.QmsObjectives.ToListAsync();
            _response.Result = objectives;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("objectives")]
        public async Task<IActionResult> CreateObjective([FromBody] QmsObjective objective)
        {
            _context.QmsObjectives.Add(objective);
            await _context.SaveChangesAsync();
            _response.Result = objective;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("objectives/{id}")]
        public async Task<IActionResult> UpdateObjective(int id, [FromBody] QmsObjective objective)
        {
            if (id != objective.Id) return BadRequest();
            _context.Entry(objective).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = objective;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("objectives/{id}")]
        public async Task<IActionResult> DeleteObjective(int id)
        {
            var objective = await _context.QmsObjectives.FindAsync(id);
            if (objective == null) return NotFound();
            _context.QmsObjectives.Remove(objective);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= INTERESTED PARTIES =======================
        [HttpGet("parties")]
        public async Task<IActionResult> GetInterestedParties()
        {
            var parties = await _context.QmsInterestedParties.ToListAsync();
            _response.Result = parties;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("parties")]
        public async Task<IActionResult> CreateInterestedParty([FromBody] QmsInterestedParty party)
        {
            _context.QmsInterestedParties.Add(party);
            await _context.SaveChangesAsync();
            _response.Result = party;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("parties/{id}")]
        public async Task<IActionResult> UpdateInterestedParty(int id, [FromBody] QmsInterestedParty party)
        {
            if (id != party.Id) return BadRequest();
            _context.Entry(party).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = party;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("parties/{id}")]
        public async Task<IActionResult> DeleteInterestedParty(int id)
        {
            var party = await _context.QmsInterestedParties.FindAsync(id);
            if (party == null) return NotFound();
            _context.QmsInterestedParties.Remove(party);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= RISKS =======================
        [HttpGet("risks")]
        public async Task<IActionResult> GetRisks()
        {
            var risks = await _context.QmsRisks.ToListAsync();
            _response.Result = risks;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("risks")]
        public async Task<IActionResult> CreateRisk([FromBody] QmsRisk risk)
        {
            _context.QmsRisks.Add(risk);
            await _context.SaveChangesAsync();
            _response.Result = risk;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("risks/{id}")]
        public async Task<IActionResult> UpdateRisk(int id, [FromBody] QmsRisk risk)
        {
            if (id != risk.Id) return BadRequest();
            _context.Entry(risk).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = risk;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("risks/{id}")]
        public async Task<IActionResult> DeleteRisk(int id)
        {
            var risk = await _context.QmsRisks.FindAsync(id);
            if (risk == null) return NotFound();
            _context.QmsRisks.Remove(risk);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= OPPORTUNITIES =======================
        [HttpGet("opportunities")]
        public async Task<IActionResult> GetOpportunities()
        {
            var opps = await _context.QmsOpportunities.ToListAsync();
            _response.Result = opps;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("opportunities")]
        public async Task<IActionResult> CreateOpportunity([FromBody] QmsOpportunity opp)
        {
            _context.QmsOpportunities.Add(opp);
            await _context.SaveChangesAsync();
            _response.Result = opp;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("opportunities/{id}")]
        public async Task<IActionResult> UpdateOpportunity(int id, [FromBody] QmsOpportunity opp)
        {
            if (id != opp.Id) return BadRequest();
            _context.Entry(opp).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = opp;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("opportunities/{id}")]
        public async Task<IActionResult> DeleteOpportunity(int id)
        {
            var opp = await _context.QmsOpportunities.FindAsync(id);
            if (opp == null) return NotFound();
            _context.QmsOpportunities.Remove(opp);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= INSTRUMENTS =======================
        [HttpGet("instruments")]
        public async Task<IActionResult> GetInstruments()
        {
            var instruments = await _context.QmsInstruments.ToListAsync();
            _response.Result = instruments;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("instruments")]
        public async Task<IActionResult> CreateInstrument([FromBody] QmsInstrument instrument)
        {
            _context.QmsInstruments.Add(instrument);
            await _context.SaveChangesAsync();
            _response.Result = instrument;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("instruments/{id}")]
        public async Task<IActionResult> UpdateInstrument(int id, [FromBody] QmsInstrument instrument)
        {
            if (id != instrument.Id) return BadRequest();
            _context.Entry(instrument).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = instrument;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("instruments/{id}")]
        public async Task<IActionResult> DeleteInstrument(int id)
        {
            var instrument = await _context.QmsInstruments.FindAsync(id);
            if (instrument == null) return NotFound();
            _context.QmsInstruments.Remove(instrument);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= SUPPLIERS =======================
        [HttpGet("suppliers")]
        public async Task<IActionResult> GetSuppliers()
        {
            var suppliers = await _context.QmsSuppliers.ToListAsync();
            _response.Result = suppliers;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("suppliers")]
        public async Task<IActionResult> CreateSupplier([FromBody] QmsSupplier supplier)
        {
            _context.QmsSuppliers.Add(supplier);
            await _context.SaveChangesAsync();
            _response.Result = supplier;
            _response.StatusCode = HttpStatusCode.Created;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPut("suppliers/{id}")]
        public async Task<IActionResult> UpdateSupplier(int id, [FromBody] QmsSupplier supplier)
        {
            if (id != supplier.Id) return BadRequest();
            _context.Entry(supplier).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            _response.Result = supplier;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpDelete("suppliers/{id}")]
        public async Task<IActionResult> DeleteSupplier(int id)
        {
            var supplier = await _context.QmsSuppliers.FindAsync(id);
            if (supplier == null) return NotFound();
            _context.QmsSuppliers.Remove(supplier);
            await _context.SaveChangesAsync();
            _response.IsSuccess = true;
            _response.StatusCode = HttpStatusCode.OK;
            return Ok(_response);
        }

        // ======================= SUPPLIER SCORES =======================
        [HttpGet("suppliers/{id}/scores")]
        public async Task<IActionResult> GetSupplierScores(int id, [FromQuery] int year)
        {
            var scores = await _context.QmsSupplierScores
                .Where(s => s.SupplierId == id && s.Year == year)
                .ToListAsync();
            _response.Result = scores;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }

        [HttpPost("suppliers/{id}/scores")]
        public async Task<IActionResult> SaveSupplierScores(int id, [FromBody] List<QmsSupplierScore> scores)
        {
            // Remove existing scores for the same months/years
            foreach(var score in scores)
            {
                var existing = await _context.QmsSupplierScores
                    .FirstOrDefaultAsync(s => s.SupplierId == id && s.Month == score.Month && s.Year == score.Year);
                
                if (existing != null)
                {
                    existing.QualityScore = score.QualityScore;
                    existing.DeliveryScore = score.DeliveryScore;
                    existing.CommunicationScore = score.CommunicationScore;
                    existing.Ncrs = score.Ncrs;
                    _context.QmsSupplierScores.Update(existing);
                }
                else
                {
                    score.SupplierId = id;
                    _context.QmsSupplierScores.Add(score);
                }
            }
            await _context.SaveChangesAsync();
            _response.Result = scores;
            _response.StatusCode = HttpStatusCode.OK;
            _response.IsSuccess = true;
            return Ok(_response);
        }
    }
}

