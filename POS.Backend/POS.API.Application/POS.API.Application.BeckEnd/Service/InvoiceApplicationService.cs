using POS.API.Application.BeckEnd.Models;
using System.Net;

namespace POS.API.Application.BeckEnd.Messaging.Management.Service
{
    public interface IInvoiceApplicationDetailService
    {
        Task<APIResponse> SendAsync<TRequest>(string endpoint, HttpMethod method, TRequest request);
    }
    public class InvoiceApplicationService : IInvoiceApplicationDetailService
    {
        private readonly IHttpClientFactory _httpClientFactory;

        public InvoiceApplicationService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        public async Task<APIResponse> SendAsync<TRequest>(string endpoint, HttpMethod method, TRequest request = default)
        {
            var client = _httpClientFactory.CreateClient("InvoiceApplication");

            HttpResponseMessage response;

            if (method == HttpMethod.Get)
            {
                response = await client.GetAsync(endpoint);
            }
            else if (method == HttpMethod.Post)
            {
                response = await client.PostAsJsonAsync(endpoint, request);
            }
            else
            {
                throw new NotSupportedException("Method not supported");
            }
            response.EnsureSuccessStatusCode();

            return await response.Content.ReadFromJsonAsync<APIResponse>()  ?? new APIResponse { IsSuccess = false };
        }
    }       
}
