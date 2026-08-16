using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POS.API.Application.BeckEnd.Data;
using POS.API.Application.BeckEnd.Models;

namespace POS.API.Application.BeckEnd.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class QmsHrController : ControllerBase
    {
        private readonly ApplicationdbContext _context;

        public QmsHrController(ApplicationdbContext context)
        {
            _context = context;
        }

        // ================= EMPLOYEES =================

        [HttpGet("employees")]
        public async Task<IActionResult> GetEmployees()
        {
            var employees = await _context.QmsEmployees.ToListAsync();
            return Ok(new APIResponse { IsSuccess = true, Result = employees, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpPost("employees")]
        public async Task<IActionResult> CreateEmployee([FromBody] QmsEmployee employee)
        {
            if (employee == null) return BadRequest();

            employee.CreatedDate = DateTime.UtcNow;
            _context.QmsEmployees.Add(employee);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = employee, StatusCode = System.Net.HttpStatusCode.Created });
        }

        [HttpPut("employees/{id}")]
        public async Task<IActionResult> UpdateEmployee(int id, [FromBody] QmsEmployee employee)
        {
            if (id != employee.Id) return BadRequest();

            _context.Entry(employee).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!QmsEmployeeExists(id)) return NotFound();
                else throw;
            }

            return Ok(new APIResponse { IsSuccess = true, Result = employee, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpDelete("employees/{id}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var employee = await _context.QmsEmployees.FindAsync(id);
            if (employee == null) return NotFound();

            // Check if there are training records associated
            var trainingRecords = _context.QmsTrainingRecords.Where(tr => tr.EmployeeId == id);
            _context.QmsTrainingRecords.RemoveRange(trainingRecords);

            _context.QmsEmployees.Remove(employee);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, StatusCode = System.Net.HttpStatusCode.NoContent });
        }

        // ================= TRAINING RECORDS =================

        [HttpGet("training-records")]
        public async Task<IActionResult> GetTrainingRecords()
        {
            var records = await _context.QmsTrainingRecords.Include(r => r.Employee).ToListAsync();
            return Ok(new APIResponse { IsSuccess = true, Result = records, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpPost("training-records")]
        public async Task<IActionResult> CreateTrainingRecord([FromBody] QmsTrainingRecord record)
        {
            if (record == null) return BadRequest();

            var employee = await _context.QmsEmployees.FindAsync(record.EmployeeId);
            if (employee != null)
            {
                record.EmployeeName = employee.FullName; // Cache the name
            }

            record.CreatedDate = DateTime.UtcNow;
            _context.QmsTrainingRecords.Add(record);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = record, StatusCode = System.Net.HttpStatusCode.Created });
        }

        [HttpPut("training-records/{id}")]
        public async Task<IActionResult> UpdateTrainingRecord(int id, [FromBody] QmsTrainingRecord record)
        {
            if (id != record.Id) return BadRequest();

            _context.Entry(record).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!QmsTrainingRecordExists(id)) return NotFound();
                else throw;
            }

            return Ok(new APIResponse { IsSuccess = true, Result = record, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpDelete("training-records/{id}")]
        public async Task<IActionResult> DeleteTrainingRecord(int id)
        {
            var record = await _context.QmsTrainingRecords.FindAsync(id);
            if (record == null) return NotFound();

            _context.QmsTrainingRecords.Remove(record);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, StatusCode = System.Net.HttpStatusCode.NoContent });
        }

        // ================= DEPARTMENTS =================

        [HttpGet("departments")]
        public async Task<IActionResult> GetDepartments()
        {
            var departments = await _context.QmsDepartments.ToListAsync();
            return Ok(new APIResponse { IsSuccess = true, Result = departments, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpPost("departments")]
        public async Task<IActionResult> CreateDepartment([FromBody] QmsDepartment department)
        {
            if (department == null) return BadRequest();

            _context.QmsDepartments.Add(department);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = department, StatusCode = System.Net.HttpStatusCode.Created });
        }

        [HttpDelete("departments/{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            var department = await _context.QmsDepartments.FindAsync(id);
            if (department == null) return NotFound();

            _context.QmsDepartments.Remove(department);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, StatusCode = System.Net.HttpStatusCode.NoContent });
        }

        // ================= JOB TITLES =================

        [HttpGet("jobtitles")]
        public async Task<IActionResult> GetJobTitles()
        {
            var jobTitles = await _context.QmsJobTitles.ToListAsync();
            return Ok(new APIResponse { IsSuccess = true, Result = jobTitles, StatusCode = System.Net.HttpStatusCode.OK });
        }

        [HttpPost("jobtitles")]
        public async Task<IActionResult> CreateJobTitle([FromBody] QmsJobTitle jobTitle)
        {
            if (jobTitle == null) return BadRequest();

            _context.QmsJobTitles.Add(jobTitle);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, Result = jobTitle, StatusCode = System.Net.HttpStatusCode.Created });
        }

        [HttpDelete("jobtitles/{id}")]
        public async Task<IActionResult> DeleteJobTitle(int id)
        {
            var jobTitle = await _context.QmsJobTitles.FindAsync(id);
            if (jobTitle == null) return NotFound();

            _context.QmsJobTitles.Remove(jobTitle);
            await _context.SaveChangesAsync();

            return Ok(new APIResponse { IsSuccess = true, StatusCode = System.Net.HttpStatusCode.NoContent });
        }

        private bool QmsEmployeeExists(int id)
        {
            return _context.QmsEmployees.Any(e => e.Id == id);
        }

        private bool QmsTrainingRecordExists(int id)
        {
            return _context.QmsTrainingRecords.Any(e => e.Id == id);
        }
    }
}

