namespace POS.API.Application.BeckEnd.Models
{
    public class SystemParameters
    {
        public Guid SystemParametersId { get; set; }
        public string? Name { get; set; }
        public string? Value { get; set; }
        public bool? IsActive { get; set; }
    }
}
