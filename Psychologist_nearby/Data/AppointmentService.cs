using Microsoft.EntityFrameworkCore;
using Psychologist_nearby.Data;
using System.Data;
using Microsoft.EntityFrameworkCore.Storage;
using MySqlConnector;
using System.Security.Claims;

namespace Psychologist_nearby.Services;

public class AppointmentService(ApplicationDbContext context, ILogger<AppointmentService> logger)
{
    private readonly ApplicationDbContext _context = context;
    private readonly ILogger<AppointmentService> _logger = logger;
    
    public async Task<string?> AssignAppointmentAsync(
        ClaimsPrincipal principal,
        int clientId,
        DateTime selectedDateTime)
    {
        if (principal.Identity?.IsAuthenticated != true ||
            !int.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier),
                out int psychologistId))
        {
            return "Необходимо авторизоваться.";
        }

        return await CreateAppointmentAsync(
            clientId,
            psychologistId,
            selectedDateTime);
    }

    public async Task<string?> CreateAppointmentAsync(int clientId, int psychologistId, DateTime selectedDateTime)
    {
        var client = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == clientId);

        if (client == null)
            return "Пользователь не найден.";
        if (selectedDateTime.Date > DateTime.Today.AddYears(1))
            return "Записаться на прием можно не более чем на год вперёд";

        if (client.Role?.Name != "Client")
            return "Только клиенты могут записываться на приём.";

        var psychologist = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == psychologistId);

        if (psychologist == null || psychologist.Role?.Name != "Psychologist")
            return "Выбранный психолог не найден.";

        // 1. Проверка времени: строго с 10:00 до 19:00
        TimeSpan startTime = new TimeSpan(10, 0, 0);
        TimeSpan endTime = new TimeSpan(19, 0, 0);
        TimeSpan selectedTime = selectedDateTime.TimeOfDay;

        if (selectedTime < startTime || selectedTime > endTime)
        {
            return "Запись возможна только с 10:00 до 19:00.";
        }

        // Запись строго на ровный час (например, 10:00, 11:00 и т.д.)
        if (selectedDateTime.Minute != 0 || selectedDateTime.Second != 0)
        {
            return "Запись осуществляется строго на ровный час (например, 10:00, 11:00 и т.д.).";
        }
        if (selectedDateTime <= DateTime.Now)
            return "Нельзя записаться на прошедшее время.";

        var targetDate = selectedDateTime.Date;

        await using var transaction = _context.Database.IsRelational()
    ? await _context.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted)
    : null;

        if (transaction is not null)
        {
            await using var command = _context.Database.GetDbConnection().CreateCommand();
            
            command.Transaction = transaction.GetDbTransaction();
            command.CommandText =
                "SELECT `Id` FROM `Users` WHERE `Id` = @psychologistId FOR UPDATE";

            var parameter = command.CreateParameter();
            parameter.ParameterName = "@psychologistId";
            parameter.Value = psychologistId;
            command.Parameters.Add(parameter);

            if (await command.ExecuteScalarAsync() is null)
            {
                return "Выбранный психолог не найден.";
            }
        }

        // 2. Проверка: не больше 5 записей у психолога в этот день
        int dailyCount = await _context.Appointments
            .Where(a => a.PsychologistId == psychologistId
                        && a.AppointmentDate.Date == targetDate
                        && a.Status == "Confirmed")
            .CountAsync();

        if (dailyCount >= 5)
        {
            return "У этого психолога на этот день уже исчерпан лимит записей (максимум 5 в день).";
        }

        // 3. Проверка на дубликаты / занятость точного времени
        bool isSlotTaken = await _context.Appointments
            .AnyAsync(a => a.PsychologistId == psychologistId
                        && a.AppointmentDate == selectedDateTime
                        && a.Status == "Confirmed");

        if (isSlotTaken)
        {
            return "Это время уже занято, выберите другой слот.";
        }

        // 4. Проверка: не записан ли сам клиент на это же время к другому/этому же психологу
        bool clientBusy = await _context.Appointments
            .AnyAsync(a => a.UserId == clientId
                        && a.AppointmentDate == selectedDateTime
                        && a.Status == "Confirmed");

        if (clientBusy)
        {
            return "У вас уже есть активная запись на это же время.";
        }

        // 5. Создаем запись
        var appointment = new Appointment
        {
            UserId = clientId,
            PsychologistId = psychologistId,
            AppointmentDate = selectedDateTime,
            Status = "Confirmed",
            TimeCreated = DateTime.Now
        };

        _context.Appointments.Add(appointment);

        try
        {
            await _context.SaveChangesAsync();

            if (transaction is not null)
            {
                await transaction.CommitAsync();
            }
        }
        catch (DbUpdateException ex)
        when (ex.InnerException is MySqlException { Number: 1062 } mysqlException)
        {
            _context.Entry(appointment).State = EntityState.Detached;

            var message = mysqlException.Message.TrimEnd();

            if (message.EndsWith(
                "UX_Appointments_Psychologist_Time'",
                StringComparison.OrdinalIgnoreCase))
            {
                return "Это время уже занято. Выберите другое время.";
            }

            if (message.EndsWith(
                "UX_Appointments_Client_Time'",
                StringComparison.OrdinalIgnoreCase))
            {
                return "У вас уже есть консультация на это время.";
            }

            _logger.LogWarning(
                "MySQL отклонила запись по уникальному ограничению. Код {ErrorNumber}.",
                mysqlException.Number);

            return "Не удалось сохранить запись. Попробуйте позже.";
        }
        catch (DbUpdateException ex)
        {
            _context.Entry(appointment).State = EntityState.Detached;

            _logger.LogError(ex,
                "Ошибка сохранения записи к психологу.");

            return "Не удалось сохранить запись. Попробуйте позже.";
        }
        catch (TimeoutException ex)
        {
            _context.Entry(appointment).State = EntityState.Detached;

            _logger.LogError(ex,
                "Превышено время ожидания при сохранении записи.");

            return "Превышено время ожидания. Попробуйте позже.";
        }

        _logger.LogInformation("Клиент ID {ClientId} успешно записан к психологу ID {PsychologistId} на {Date}", clientId, psychologistId, selectedDateTime);

        return null; // Успешно, ошибок нет
    }

    public async Task<IReadOnlyList<int>> GetAvailableHoursAsync(int clientId, int psychologistId, DateTime selectedDate)
    {
        var dayStart = selectedDate.Date;
        var now = DateTime.Now;

        if (psychologistId <= 0 ||
            dayStart < now.Date ||
            dayStart > now.Date.AddYears(1))
        {
            return Array.Empty<int>();
        }

        var dayEnd = dayStart.AddDays(1);

        var appointments = await _context.Appointments
            .Where(a => a.Status == "Confirmed" &&
                        a.AppointmentDate >= dayStart &&
                        a.AppointmentDate < dayEnd &&
                        (a.PsychologistId == psychologistId || a.UserId == clientId))
            .Select(a => new { a.PsychologistId, a.AppointmentDate })
            .ToListAsync();

        if (appointments.Count(a => a.PsychologistId == psychologistId) >= 5)
        {
            return Array.Empty<int>();
        }

        var occupiedTimes = appointments
            .Select(a => a.AppointmentDate)
            .ToHashSet();

        return Enumerable.Range(10, 10)
            .Where(hour =>
            {
                var slot = dayStart.AddHours(hour);
                return slot > now && !occupiedTimes.Contains(slot);
            })
            .ToArray();
    }
}