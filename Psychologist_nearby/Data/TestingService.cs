using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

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
            .Include(t => t.Questions.OrderBy(q => q.SortOrder))
            .Include(t => t.Answers)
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
    // Сохранение результатов всех этапов диагностики
    public async Task SaveDiagnosisAsync(
        IEnumerable<(int TestId, int Score, string Status)> results,
        int? userId)
    {
        using var context = await _dbFactory
            .CreateDbContextAsync()
            .ConfigureAwait(false);

        var created = DateTime.Now;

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

        await context.SaveChangesAsync()
            .ConfigureAwait(false);
    }
}