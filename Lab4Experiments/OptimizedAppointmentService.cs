using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Psychologist_nearby.Data;


namespace Lab4Experiments;

internal sealed partial class OptimizedAppointmentService(ApplicationDbContext context, ILogger<OptimizedAppointmentService> logger)
{
    private readonly ApplicationDbContext _context = context;
    private readonly ILogger<OptimizedAppointmentService> _logger = logger;

    public async Task<string?> CreateAppointmentAsync(int clientId, int psychologistId, DateTime selectedDateTime)
    {
        var users = await _context.Users
            .Include(u => u.Role)
            .Where(u => u.Id == clientId || u.Id == psychologistId)
            .ToListAsync().ConfigureAwait(false);

        var client = users.FirstOrDefault(u => u.Id == clientId);

        if (client == null)
            return "Пользователь не найден.";

        if (client.Role?.Name != "Client")
            return "Только клиенты могут записываться на приём.";

        var psychologist = users.FirstOrDefault(
            u => u.Id == psychologistId);

        if (psychologist == null ||
            psychologist.Role?.Name != "Psychologist")
        {
            return "Выбранный психолог не найден.";
        }

        // 1. Проверка времени: строго с 10:00 до 19:00
        TimeSpan startTime = new TimeSpan(10, 0, 0);
        TimeSpan endTime = new TimeSpan(19, 0, 0);
        TimeSpan selectedTime = selectedDateTime.TimeOfDay;

        if (selectedTime < startTime || selectedTime > endTime)
        {
            return "Запись возможна только с 10:00 до 20:00.";
        }

        // Запись строго на ровный час (например, 10:00, 11:00 и т.д.)
        if (selectedDateTime.Minute != 0 || selectedDateTime.Second != 0)
        {
            return "Запись осуществляется строго на ровный час (например, 10:00, 11:00 и т.д.).";
        }
        if (selectedDateTime <= DateTime.Now)
            return "Нельзя записаться на прошедшее время.";

        var targetDate = selectedDateTime.Date;

        // 2. Проверка: не больше 5 записей у психолога в этот день
        int dailyCount = await _context.Appointments
            .Where(a => a.PsychologistId == psychologistId
                        && a.AppointmentDate.Date == targetDate
                        && a.Status == "Confirmed")
            .CountAsync().ConfigureAwait(false);

        if (dailyCount >= 5)
        {
            return "У этого психолога на этот день уже исчерпан лимит записей (максимум 5 в день).";
        }

        // 3. Проверка на дубликаты / занятость точного времени
        bool isSlotTaken = await _context.Appointments
         .AnyAsync(a => a.PsychologistId == psychologistId
                     && a.AppointmentDate == selectedDateTime
                     && a.Status == "Confirmed")
         .ConfigureAwait(false);

        if (isSlotTaken)
        {
            return "Это время уже занято, выберите другой слот.";
        }

        // 4. Проверка: не записан ли сам клиент на это же время к другому/этому же психологу
        bool clientBusy = await _context.Appointments
            .AnyAsync(a => a.UserId == clientId
                        && a.AppointmentDate == selectedDateTime
                        && a.Status == "Confirmed")
            .ConfigureAwait(false);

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
            await _context.SaveChangesAsync().ConfigureAwait(false);
        }
        catch (DbUpdateException ex)
        {
            _context.Entry(appointment).State = EntityState.Detached;

            LogSaveError(ex);

            return "Не удалось сохранить запись. Попробуйте позже.";
        }
        catch (TimeoutException ex)
        {
            _context.Entry(appointment).State = EntityState.Detached;

            LogSaveTimeout(ex);

            return "Превышено время ожидания. Попробуйте позже.";
        }

        LogAppointmentCreated(clientId, psychologistId, selectedDateTime);

        return null; // Успешно, ошибок нет
    }

    [LoggerMessage(
        EventId = 1,
        Level = LogLevel.Error,
        Message = "Ошибка сохранения записи к психологу.")]
    private partial void LogSaveError(Exception ex);

    [LoggerMessage(
        EventId = 2,
        Level = LogLevel.Error,
        Message = "Превышено время ожидания при сохранении записи.")]
    private partial void LogSaveTimeout(Exception ex);

    [LoggerMessage(
        EventId = 3,
        Level = LogLevel.Information,
        Message = "Клиент ID {ClientId} успешно записан к психологу ID {PsychologistId} на {Date}")]
    private partial void LogAppointmentCreated(
        int clientId,
        int psychologistId,
        DateTime date);
}