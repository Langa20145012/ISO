using Microsoft.AspNetCore.SignalR;

namespace POS.API.Application.BeckEnd.Hubs
{
    public class ChatHub : Hub
    {
        public async Task SendMessage(string user, string message)
        {
            var time = DateTime.Now.ToShortTimeString();
            await Clients.All.SendAsync("ReceiveMessage", user, message, time);
        }
    }
}
