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
    DateTime selectedDateTime,
    bool isTrial = false)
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
    selectedDateTime,
    isTrial: isTrial);
    }

    public async Task<string?> CreateAppointmentAsync(
        int clientId,
        int psychologistId,
        DateTime selectedDateTime,
        Action<int>? onCreated = null,
        bool isTrial = false)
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
            IsTrial = isTrial,
            TimeCreated = DateTime.Now
        };

        _context.Appointments.Add(appointment);

        _context.Appointments.Add(appointment);

        try
        {
            // B08. Назначение пробной консультации
            if (isTrial)
            {
                int updated = await _context.Users
                    .Where(u => u.Id == clientId
                        && u.Role.Name == "Client"
                        && (u.ClientStatus == "Registered"
                            || u.ClientStatus == "TestCompleted"))
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(
                            u => u.ClientStatus,
                            "TrialScheduled"));

                if (updated == 0)
                {
                    _context.Entry(appointment).State =
                        EntityState.Detached;

                    return "Пробная консультация уже назначена " +
                           "или клиент прошёл этот этап.";
                }
            }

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

        onCreated?.Invoke(appointment.Id);

        return null; // Успешно, ошибок нет
    }

    // Перенос консультации психологом
    public async Task<string?> RescheduleAppointmentAsync(
        ClaimsPrincipal principal,
        int appointmentId,
        DateTime originalDateTime,
        DateTime newDateTime)
    {
        if (principal.Identity?.IsAuthenticated != true ||
            !int.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier),
                out int psychologistId))
            return "Необходимо авторизоваться.";

        if (newDateTime == originalDateTime)
            return "Выберите другую дату или время.";

        if (newDateTime.TimeOfDay.Ticks % TimeSpan.TicksPerHour != 0)
            return "Выберите ровный час.";

        try
        {
            await using var transaction = await _context.Database
                .BeginTransactionAsync(IsolationLevel.ReadCommitted);

            // Блокировка строки психолога
            await _context.Database.ExecuteSqlInterpolatedAsync(
                $"SELECT Id FROM Users WHERE Id = {psychologistId} FOR UPDATE");

            bool isPsychologist = await _context.Users
                .AnyAsync(u => u.Id == psychologistId &&
                               u.Role.Name == "Psychologist");

            if (!isPsychologist)
                return "Переносить консультации может только психолог.";

            // Поиск действующей консультации
            var appointment = await _context.Appointments
                .AsNoTracking()
                .FirstOrDefaultAsync(a =>
                    a.Id == appointmentId &&
                    a.PsychologistId == psychologistId &&
                    a.Status == "Confirmed" &&
                    a.AppointmentDate == originalDateTime &&
                    a.AppointmentDate > DateTime.Now);

            if (appointment == null)
                return "Консультация недоступна для переноса.";

            // Проверка свободного времени
            var hours = await GetAvailableHoursAsync(
                appointment.UserId, psychologistId, newDateTime, appointmentId);

            if (!hours.Contains(newDateTime.Hour))
                return "Выбранное время недоступно.";

            // Изменение даты консультации
            var now = DateTime.Now;

            if (newDateTime <= now)
                return "Выбранное время уже прошло.";

            int updated = await _context.Appointments
                .Where(a => a.Id == appointmentId &&
                            a.PsychologistId == psychologistId &&
                            a.UserId == appointment.UserId &&
                            a.Status == "Confirmed" &&
                            a.AppointmentDate == originalDateTime &&
                            a.AppointmentDate > now)
                .ExecuteUpdateAsync(s => s.SetProperty(
                    a => a.AppointmentDate, newDateTime));

            if (updated == 0)
                return "Консультация уже изменена или отменена.";

            await transaction.CommitAsync();

            return null;
        }
        catch (MySqlException ex) when (ex.Number == 1062)
        {
            return "Выбранное время уже занято. Выберите другое время.";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ошибка переноса консультации {Id}", appointmentId);

            return "Не удалось подтвердить перенос. Проверьте расписание.";
        }
    }

    public async Task<IReadOnlyList<int>> GetAvailableHoursAsync(int clientId, int psychologistId, DateTime selectedDate, int? excludeAppointmentId = null)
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
            .Select(a => new { a.Id, a.PsychologistId, a.UserId, a.AppointmentDate })
            .ToListAsync();

        if (appointments.Count(a =>a.PsychologistId == psychologistId && !(a.Id == excludeAppointmentId && a.UserId == clientId)) >= 5)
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