using System.Diagnostics;
using System.Globalization;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Psychologist_nearby.Data;
using Psychologist_nearby.Services;

namespace Lab4Experiments;

internal static class AppointmentExperiment
{
    private const int Operations = 100;

    private static readonly DateTime StartDate =
        DateTime.Today.AddDays(1).AddHours(12);

    private sealed record ExperimentResult(
    double TimeMs,
    int ReadQueries,
    int CreatedAppointments);

    // Подготовка тестовой базы
    private static async Task PrepareDatabaseAsync(
        ApplicationDbContext context)
    {
        await context.Database.EnsureCreatedAsync()
    .ConfigureAwait(false);

        context.Roles.AddRange(
            new Role
            {
                Id = 1,
                Name = "Client"
            },
            new Role
            {
                Id = 2,
                Name = "Psychologist"
            });

        context.Users.AddRange(
            new User
            {
                Id = 1,
                Email = "client@test.local",
                PasswordHash = "test_hash",
                RoleId = 1,
                IsEmailConfirmed = true
            },
            new User
            {
                Id = 2,
                Email = "psychologist@test.local",
                PasswordHash = "test_hash",
                RoleId = 2,
                IsEmailConfirmed = true
            });
        
        await context.SaveChangesAsync()
            .ConfigureAwait(false);
    }

    // Вызов исходной или альтернативной реализации
    private static async Task<string?> ExecuteAsync(
        ApplicationDbContext context,
        bool optimized,
        int clientId,
        int psychologistId,
        DateTime date)
    {
        if (optimized)
        {
            var service = new OptimizedAppointmentService(
                context,
                NullLogger<OptimizedAppointmentService>.Instance);

            return await service.CreateAppointmentAsync(
                clientId, psychologistId, date)
                .ConfigureAwait(false);
        }

        var baseline = new AppointmentService(
            context,
            NullLogger<AppointmentService>.Instance);

        return await baseline.CreateAppointmentAsync(
            clientId, psychologistId, date)
            .ConfigureAwait(false);
    }

    // Измерение одного варианта
    private static async Task<ExperimentResult> MeasureAsync(
        bool optimized)
    {
        var connection =
        new SqliteConnection("Data Source=:memory:");

        await using var connectionScope =
            connection.ConfigureAwait(false);

        await connection.OpenAsync()
            .ConfigureAwait(false);

        var counter = new SqlCommandCounter();

        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseSqlite(connection)
                .AddInterceptors(counter)
                .Options;

        var preparationContext =
        new ApplicationDbContext(options);

        await using (preparationContext.ConfigureAwait(false))
        {
            await PrepareDatabaseAsync(preparationContext)
                .ConfigureAwait(false);
        }

        counter.Reset();

        var stopwatch = Stopwatch.StartNew();

        for (int i = 0; i < Operations; i++)
        {
            var context = new ApplicationDbContext(options);

            await using var contextScope =
                context.ConfigureAwait(false);

            string? result = await ExecuteAsync(
    context,
    optimized,
    1,
    2,
    StartDate.AddDays(i))
    .ConfigureAwait(false);

            if (result != null)
            {
                throw new InvalidOperationException(result);
            }
        }

        stopwatch.Stop();

        int readQueries = counter.ReadCount;

        var verificationContext =
        new ApplicationDbContext(options);

        await using var verificationScope =
            verificationContext.ConfigureAwait(false);

        int created = await verificationContext.Appointments
            .CountAsync()
            .ConfigureAwait(false);

        if (created != Operations)
        {
            throw new InvalidOperationException(
                "Incorrect appointment count");
        }

        return new ExperimentResult(
            stopwatch.Elapsed.TotalMilliseconds,
            readQueries,
            created);
    }

    // Проверка функционального поведения
    private static async Task<string[]> VerifyAsync(
        bool optimized)
    {
        var connection =
        new SqliteConnection("Data Source=:memory:");

        await using var connectionScope =
            connection.ConfigureAwait(false);

        await connection.OpenAsync()
            .ConfigureAwait(false);

        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseSqlite(connection)
                .Options;

        var context = new ApplicationDbContext(options);

        await using var contextScope =
            context.ConfigureAwait(false);

        await PrepareDatabaseAsync(context)
            .ConfigureAwait(false);

        var results = new List<string>();

        async Task Check(
            string scenario,
            int clientId,
            int psychologistId,
            DateTime date,
            bool expectedSuccess)
        {
            int before =
            await context.Appointments.CountAsync()
            .ConfigureAwait(false);

            string? result = await ExecuteAsync(
                context,
                optimized,
                clientId,
                psychologistId,
                date)
                .ConfigureAwait(false);

            int after =
                await context.Appointments.CountAsync()
                    .ConfigureAwait(false);

            bool success = result == null;

            if (success != expectedSuccess)
            {
                throw new InvalidOperationException(
                    $"Incorrect behavior: {scenario}");
            }

            int expectedCount =
                before + (expectedSuccess ? 1 : 0);

            if (after != expectedCount)
            {
                throw new InvalidOperationException(
                    $"Incorrect database state: {scenario}");
            }

            if (expectedSuccess)
            {
                bool exists = await context.Appointments
                    .AnyAsync(a =>
                        a.UserId == clientId &&
                        a.PsychologistId == psychologistId &&
                        a.AppointmentDate == date &&
                        a.Status == "Confirmed")
                    .ConfigureAwait(false);

                if (!exists)
                {
                    throw new InvalidOperationException(
                        $"Incorrect appointment: {scenario}");
                }
            }

            results.Add(
                $"{scenario}: {result ?? "SUCCESS"}; count={after}");
        }

        await Check(
    "Missing client",
    999, 2, StartDate, false)
    .ConfigureAwait(false);

        await Check(
            "Wrong client role",
            2, 2, StartDate, false)
            .ConfigureAwait(false);

        await Check(
            "Missing psychologist",
            1, 999, StartDate, false)
            .ConfigureAwait(false);

        await Check(
            "Wrong psychologist role",
            1, 1, StartDate, false)
            .ConfigureAwait(false);

        await Check(
            "Invalid time",
            1, 2, StartDate.Date.AddHours(9), false)
            .ConfigureAwait(false);

        await Check(
            "Invalid minutes",
            1, 2, StartDate.AddMinutes(30), false)
            .ConfigureAwait(false);

        await Check(
            "Past date",
            1, 2, StartDate.AddDays(-2), false)
            .ConfigureAwait(false);

        await Check(
            "Valid appointment",
            1, 2, StartDate, true)
            .ConfigureAwait(false);

        await Check(
            "Occupied slot",
            1, 2, StartDate, false)
            .ConfigureAwait(false);

        // Доведение количества записей до пяти
        for (int i = 1; i <= 4; i++)
        {
            await Check(
                $"Appointment {i + 1}",
                1, 2, StartDate.AddHours(i), true)
                .ConfigureAwait(false);
        }

        await Check(
            "Daily limit",
            1, 2, StartDate.AddHours(5), false)
            .ConfigureAwait(false);

        return results.ToArray();
    }

    public static async Task RunAsync()
    {
        CultureInfo.CurrentCulture =
            CultureInfo.InvariantCulture;

        Console.WriteLine(Resources.AppointmentExperimentTitle);
        Console.WriteLine($"Runtime: {Environment.Version}");
        Console.WriteLine(Resources.AppointmentDatabase);
        Console.WriteLine($"Operations per run: {Operations}");
        Console.WriteLine($"Warmups: {Measurement.Warmups}");
        Console.WriteLine($"Repeats: {Measurement.Repeats}");

        // Проверка эквивалентности
        string[] baselineChecks =
            await VerifyAsync(false)
                .ConfigureAwait(false);

        string[] optimizedChecks =
            await VerifyAsync(true)
                .ConfigureAwait(false);

        if (!baselineChecks.SequenceEqual(optimizedChecks))
        {
            for (int i = 0; i < baselineChecks.Length; i++)
            {
                if (baselineChecks[i] != optimizedChecks[i])
                {
                    Console.WriteLine($"Mismatch in scenario {i + 1}:");
                    Console.WriteLine($"Baseline: {baselineChecks[i]}");
                    Console.WriteLine($"Optimized: {optimizedChecks[i]}");
                    Console.WriteLine();
                }
            }

            throw new InvalidOperationException(
                "Implementations are not equivalent");
        }

        foreach (string check in baselineChecks)
        {
            Console.WriteLine(check);
        }

        Console.WriteLine(
            $"Equivalence check: PASS ({baselineChecks.Length} scenarios)");

        // Прогрев
        for (int i = 0; i < Measurement.Warmups; i++)
        {
            await MeasureAsync(false)
                .ConfigureAwait(false);

            await MeasureAsync(true)
                .ConfigureAwait(false);
        }

        var baseline = new List<ExperimentResult>();
        var optimized = new List<ExperimentResult>();

        var csv = new List<string>
        {
            "Variant;Repeat;Operations;TimeMs;ReadQueries;Created"
        };

        // Измерения с чередованием вариантов
        for (int repeat = 0;
             repeat < Measurement.Repeats;
             repeat++)
        {
            for (int offset = 0; offset < 2; offset++)
            {
                bool useOptimized =
                    (repeat + offset) % 2 == 1;

                var result =
                await MeasureAsync(useOptimized)
                    .ConfigureAwait(false);

                string name = useOptimized
                    ? "Optimized"
                    : "Baseline";

                if (useOptimized)
                    optimized.Add(result);
                else
                    baseline.Add(result);

                csv.Add(
                    $"{name};{repeat + 1};{Operations};" +
                    $"{result.TimeMs:F6};" +
                    $"{result.ReadQueries};" +
                    $"{result.CreatedAppointments}");
            }
        }

        double[] baselineTimes = baseline
            .Select(x => x.TimeMs).ToArray();

        double[] optimizedTimes = optimized
            .Select(x => x.TimeMs).ToArray();

        double baselineMedian =
            Measurement.Median(baselineTimes);

        double optimizedMedian =
            Measurement.Median(optimizedTimes);

        double speedup =
            baselineMedian / optimizedMedian;

        double improvement =
            (baselineMedian - optimizedMedian)
            / baselineMedian * 100;

        Console.WriteLine();
        Console.WriteLine(Resources.RacePerformanceResults);

        PrintResults("Baseline", baseline);
        PrintResults("Optimized", optimized);

        Console.WriteLine($"Speedup: {speedup:F3}");
        Console.WriteLine($"Time reduction: {improvement:F2}%");

        bool queriesReduced =
            baseline.All(x =>
                x.ReadQueries == Operations * 5)
            &&
            optimized.All(x =>
                x.ReadQueries == Operations * 4);

        Console.WriteLine(
            queriesReduced
                ? Resources.AppointmentQueryReductionPass
                : Resources.AppointmentQueryReductionFail);

        bool hypothesisConfirmed =
            improvement >= 10 && queriesReduced;

        Console.WriteLine(
            hypothesisConfirmed
                ? Resources.AppointmentHypothesisPass
                : Resources.AppointmentHypothesisFail);

        Directory.CreateDirectory("results");

        string path = Path.GetFullPath(
            "results/appointment-results.csv");

        await File.WriteAllLinesAsync(path, csv)
            .ConfigureAwait(false);

        Console.WriteLine($"CSV saved: {path}");
    }

    private static void PrintResults(
        string name,
        List<ExperimentResult> results)
    {
        double[] times = results
            .Select(x => x.TimeMs).ToArray();

        double median = Measurement.Median(times);

        Console.WriteLine(
            $"{name}: " +
            $"min={times.Min():F3} ms; " +
            $"median={median:F3} ms; " +
            $"max={times.Max():F3} ms; " +
            $"spread={Measurement.Spread(times):F3}");

        Console.WriteLine(
            $"Time per operation: " +
            $"{median / Operations:F3} ms");

        Console.WriteLine(
            $"Read queries per operation: " +
            $"{results.Average(x => x.ReadQueries) / Operations:F1}");

        Console.WriteLine(
            $"Created appointments per run: " +
            $"{results[0].CreatedAppointments}");
    }
}