using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;
using System.Text.Json;

namespace Psychologist_nearby.Data;

[SuppressMessage(
    "Performance",
    "CA1812:Avoid uninstantiated internal classes",
    Justification = "Экземпляр сервиса создаётся контейнером Dependency Injection.")]
internal sealed class TestingService
{
    private readonly IDbContextFactory<ApplicationDbContext> _dbFactory;

    public TestingService(IDbContextFactory<ApplicationDbContext> dbFactory)
    {
        _dbFactory = dbFactory;
    }

    // Получить все опубликованные тесты со всеми связанными данными
    public async Task<List<Test>> GetActiveTestsAsync()
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        return await context.Tests
    .Where(t => t.IsPublished)
    .OrderBy(t => t.Id)
    .Include(t => t.Questions
        .OrderBy(q => q.SortOrder)
        .ThenBy(q => q.Id))
    .Include(t => t.Answers.OrderBy(a => a.Id))
    .Include(t => t.Interpretations)
    .ToListAsync()
    .ConfigureAwait(false);
    }

    // Сохранить результат прохождения теста в таблицу TestResults
    public async Task SaveResultAsync(
        int testId,
        int totalScore,
        string interpretation,
        int? userId = null,
        string? userContact = null)
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        var result = new TestResult
        {
            TestId = testId,
            UserId = userId,
            TotalScore = totalScore,
            Interpretation = interpretation,
            UserContact = userContact,
            TimeCreated = DateTime.Now
        };

        context.TestResults.Add(result);

        await context.SaveChangesAsync()
            .ConfigureAwait(false);
    }
    // Получение незавершённого тестирования пользователя
    public async Task<TestProgress?> GetProgressAsync(int userId)
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        return await context.TestProgress
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.UserId == userId)
            .ConfigureAwait(false);
    }
    // Сохранение или обновление прогресса тестирования
    public async Task SaveProgressAsync(
        int userId,
        int currentTestIndex,
        int currentQuestionIndex,
        int totalQuestions,
        Dictionary<int, int> answers)
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        // Преобразуем выбранные ответы в JSON
        string answersJson = JsonSerializer.Serialize(answers);

        // Проверяем наличие сохранённого прогресса
        var progress = await context.TestProgress
            .FirstOrDefaultAsync(p => p.UserId == userId)
            .ConfigureAwait(false);

        if (progress == null)
        {
            // Пользователь начал новое тестирование
            progress = new TestProgress
            {
                UserId = userId,
                CurrentTestIndex = currentTestIndex,
                CurrentQuestionIndex = currentQuestionIndex,
                AnsweredQuestions = answers.Count,
                TotalQuestions = totalQuestions,
                AnswersJson = answersJson
            };

            context.TestProgress.Add(progress);
        }
        else
        {
            // Обновляем существующий прогресс
            progress.CurrentTestIndex = currentTestIndex;
            progress.CurrentQuestionIndex = currentQuestionIndex;
            progress.AnsweredQuestions = answers.Count;
            progress.TotalQuestions = totalQuestions;
            progress.AnswersJson = answersJson;
        }

        await context.SaveChangesAsync()
            .ConfigureAwait(false);
    }
    // Сохранение результатов всех этапов диагностики
    public async Task SaveDiagnosisAsync(
        IEnumerable<(int TestId, int Score, string Status)> results,
        int? userId)
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        var created = DateTime.Now;

        // Сохраняем результаты всех этапов
        foreach (var result in results)
        {
            context.TestResults.Add(new TestResult
            {
                TestId = result.TestId,
                UserId = userId,
                TotalScore = result.Score,
                Interpretation = result.Status,
                TimeCreated = created
            });
        }

        // Удаляем незавершённое тестирование
        // только для авторизованного пользователя
        if (userId.HasValue)
        {
            var progress = await context.TestProgress
                .FirstOrDefaultAsync(p => p.UserId == userId.Value)
                .ConfigureAwait(false);

            if (progress != null)
            {
                context.TestProgress.Remove(progress);
            }
        }

        // Сохраняем все изменения одновременно
        await context.SaveChangesAsync()
            .ConfigureAwait(false);
    }
}