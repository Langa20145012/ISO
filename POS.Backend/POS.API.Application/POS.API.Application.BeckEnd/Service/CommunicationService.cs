using POS.API.Application.BeckEnd.Models;
using System.Net;

namespace POS.API.Application.BeckEnd.Messaging.Management.Service
{
    public interface ICommunicationDetailService
    {
        Task<APIResponse> SendAsync<TRequest>(string endpoint, TRequest request);
    }
    public class CommunicationService : ICommunicationDetailService
    {
        private readonly IHttpClientFactory _httpClientFactory;

        public CommunicationService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }
       
        public async Task<APIResponse> SendAsync<TRequest>(string endpoint,TRequest request)
        {
            var client = _httpClientFactory.CreateClient("Communication");
            var response = await client.PostAsJsonAsync(endpoint, request);
            response.EnsureSuccessStatusCode();

            return await response.Content.ReadFromJsonAsync<APIResponse>() ?? new APIResponse { IsSuccess = false };
        }
    }       
}
