using Bunit;
using Bunit.TestDoubles;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Psychologist_nearby.Data;
using Psychologist_nearby.Components.Pages;

namespace Psychologist_nearby.Tests;

public class B03MaxScoreTests
{
    [Fact]
    public void MaximumScore_MatchesQuestionsAndAnswers()
    {
        using var ctx = new TestContext();
        ctx.AddTestAuthorization();
        ctx.Services.AddDbContextFactory<ApplicationDbContext>(
            o => o.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        var serviceType = typeof(Testing).Assembly.GetType(
    "Psychologist_nearby.Data.TestingService", true)!;
        ctx.Services.AddScoped(serviceType);
        ctx.Services.AddScoped<IScoreInterpreter, RangeScoreInterpreter>();

        var factory = ctx.Services.GetRequiredService<
            IDbContextFactory<ApplicationDbContext>>();
        using (var db = factory.CreateDbContext())
        {
            var test = new Test { Title = "B03" };
            for (int i = 1; i <= 3; i++)
                test.Questions.Add(new TestQuestion
                {
                    QuestionText = $"Question {i}",
                    SortOrder = i
                });

            test.Answers.Add(new TestAnswer { AnswerText = "No", Score = 0 });
            test.Answers.Add(new TestAnswer { AnswerText = "Yes", Score = 4 });
            db.Tests.Add(test);
            db.SaveChanges();
        }

        var cut = ctx.RenderComponent<Testing>();
        cut.WaitForElement(".btn-start-test").Click();
        for (int i = 0; i < 3; i++)
            cut.FindAll(".option-btn").Last().Click();

        var badge = cut.WaitForElement(".score-badge");
        Assert.Contains("из 12", badge.TextContent);
    }
}
public class B03NativeScoreTests
{
    [System.Runtime.InteropServices.DllImport(
        "ScoreNative.dll", EntryPoint = "CalculateMaxScore", ExactSpelling = true)]
    private static extern int CalculateMaxScoreNative(int count, int maxScore);

    [Theory]
    [InlineData(3, 4, 12)]
    [InlineData(0, 4, 0)]
    public void NativeScore_ReturnsExpected(int count, int maxScore, int expected)
    {
        if (!OperatingSystem.IsWindows() ||
            System.Runtime.InteropServices.RuntimeInformation.ProcessArchitecture !=
            System.Runtime.InteropServices.Architecture.X64)
            return;

        Assert.Equal(expected, CalculateMaxScoreNative(count, maxScore));
    }
}
