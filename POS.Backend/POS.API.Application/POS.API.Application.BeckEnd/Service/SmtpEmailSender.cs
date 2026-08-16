using System.Net;
using System.Net.Mail;
using System.IO;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace POS.API.Application.BeckEnd.Messaging.Management.Service
{
    public interface IEmailSender
    {
        Task SendEmailAsync(string toEmail, string subject, string message);
    }

    public class SmtpEmailSender : IEmailSender
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<SmtpEmailSender> _logger;

        public SmtpEmailSender(IConfiguration configuration, ILogger<SmtpEmailSender> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string message)
        {
            try
            {
                // Fetch email settings from configuration, falling back to user-provided SMTP details
                var smtpServer = _configuration["EmailSettings:SmtpServer"] ?? "mail.pos.co.za";
                var smtpPortStr = _configuration["EmailSettings:SmtpPort"] ?? "587";
                var senderEmail = _configuration["EmailSettings:SenderEmail"] ?? "noreply@pos.co.za";
                var senderPassword = _configuration["EmailSettings:SenderPassword"] ?? "Noreply@2026";
                var enableSslStr = _configuration["EmailSettings:EnableSsl"] ?? "true";

                int smtpPort = int.TryParse(smtpPortStr, out var port) ? port : 587;
                bool enableSsl = bool.TryParse(enableSslStr, out var ssl) ? ssl : true;

                using var mailMessage = new MailMessage
                {
                    From = new MailAddress(senderEmail, "POS"),
                    Subject = subject,
                    Body = message,
                    IsBodyHtml = true
                };

                mailMessage.To.Add(toEmail);

                using var smtpClient = new SmtpClient(smtpServer, smtpPort)
                {
                    Credentials = new NetworkCredential(senderEmail, senderPassword),
                    EnableSsl = enableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    UseDefaultCredentials = false
                };

                _logger.LogInformation("Attempting to send email to {ToEmail} using server {SmtpServer}:{SmtpPort}...", toEmail, smtpServer, smtpPort);
                await smtpClient.SendMailAsync(mailMessage);
                _logger.LogInformation("Email successfully sent to {ToEmail}.", toEmail);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {ToEmail} via SMTP.", toEmail);

                try
                {
                    string projectRoot = Directory.GetCurrentDirectory();
                    string emailFolder = Path.Combine(projectRoot, "SentEmails");
                    if (!Directory.Exists(emailFolder))
                    {
                        Directory.CreateDirectory(emailFolder);
                    }

                    string safeEmail = toEmail.Replace("@", "_at_").Replace(".", "_");
                    string fileName = $"Email_{safeEmail}_{DateTime.Now:yyyyMMdd_HHmmss}_{Guid.NewGuid().ToString()[..8]}.html";
                    string filePath = Path.Combine(emailFolder, fileName);

                    string fileContent = $"<!--\n" +
                                         $"To: {toEmail}\n" +
                                         $"Subject: {subject}\n" +
                                         $"Date: {DateTime.Now}\n" +
                                         $"SMTP Error: {ex.Message}\n" +
                                         $"-->\n\n" +
                                         $"{message}";

                    await File.WriteAllTextAsync(filePath, fileContent);

                    _logger.LogWarning("\n==================================================\n" +
                                       "  [DEVELOPER NOTICE] EMAIL SEND FALLBACK\n" +
                                       "  Failed to send email via SMTP, saved copy locally.\n" +
                                       "  Saved File: {FilePath}\n" +
                                       "  To: {ToEmail}\n" +
                                       "  Subject: {Subject}\n" +
                                       "  Body: {Body}\n" +
                                       "==================================================\n", filePath, toEmail, subject, message);
                }
                catch (Exception writeEx)
                {
                    _logger.LogError(writeEx, "Failed to write email fallback file locally.");
                }

                throw;
            }
        }
    }
}
