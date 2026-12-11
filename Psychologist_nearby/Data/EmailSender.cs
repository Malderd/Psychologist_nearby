using System.Net;
using System.Net.Mail;
using System.Globalization;
using Microsoft.Extensions.Logging;

namespace Psychologist_nearby.Data;

public class EmailSender
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailSender> _logger;

    private static readonly Action<ILogger, Exception?> LogMissingCredentials =
        LoggerMessage.Define(
            LogLevel.Error,
            new EventId(1, nameof(LogMissingCredentials)),
            "SMTP User или Password не заданы в конфигурации (User Secrets).");

    private static readonly Action<ILogger, string, Exception?> LogEmailSent =
        LoggerMessage.Define<string>(
            LogLevel.Information,
            new EventId(2, nameof(LogEmailSent)),
            "Письмо успешно отправлено на адрес {Email}");

    private static readonly Action<ILogger, string, Exception?> LogEmailError =
        LoggerMessage.Define<string>(
            LogLevel.Error,
            new EventId(3, nameof(LogEmailError)),
            "Ошибка при отправке письма на адрес {Email}");

    public EmailSender(
        IConfiguration configuration,
        ILogger<EmailSender> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public virtual async Task SendEmailAsync(
        string toEmail, string subject, string message)
    {
        try
        {
            // Читаем настройки из конфигурации
            var smtpServer = _configuration["Smtp:Server"] ?? "smtp.mail.ru";
            var smtpPortStr = _configuration["Smtp:Port"] ?? "587";

            int smtpPort = int.Parse(
                smtpPortStr, CultureInfo.InvariantCulture);

            var smtpUser = _configuration["Smtp:User"];
            var smtpPass = _configuration["Smtp:Password"];

            if (string.IsNullOrEmpty(smtpUser) ||
                string.IsNullOrEmpty(smtpPass))
            {
                LogMissingCredentials(_logger, null);

                throw new InvalidOperationException(
                    "Не заданы учетные данные для отправки почты.");
            }

            using var client = new SmtpClient(smtpServer, smtpPort)
            {
                Credentials = new NetworkCredential(smtpUser, smtpPass),
                EnableSsl = true
            };

            using var mailMessage = new MailMessage
            {
                From = new MailAddress(smtpUser, "Psychologist Nearby"),
                Subject = subject,
                Body = message,
                IsBodyHtml = false
            };

            mailMessage.To.Add(toEmail);

            await client.SendMailAsync(mailMessage).ConfigureAwait(false);

            LogEmailSent(_logger, toEmail, null);
        }
        catch (Exception ex)
        {
            LogEmailError(_logger, toEmail, ex);
            throw;
        }
    }
}