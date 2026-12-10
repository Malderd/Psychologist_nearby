using System.Diagnostics;
using System.Globalization;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Psychologist_nearby.Data;
using Psychologist_nearby.Services;

namespace Lab4Experiments;

public static class AppointmentExperiment
{
    private const int Operations = 100;

    private static readonly DateTime StartDate =
        DateTime.Today.AddDays(1).AddHours(12);

    private record ExperimentResult(
        double TimeMs,
        int ReadQueries,
        int CreatedAppointments);

    // Подготовка тестовой базы
    private static async Task PrepareDatabaseAsync(
        ApplicationDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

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

        await context.SaveChangesAsync();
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
                clientId, psychologistId, date);
        }

        var baseline = new AppointmentService(
            context,
            NullLogger<AppointmentService>.Instance);

        return await baseline.CreateAppointmentAsync(
            clientId, psychologistId, date);
    }

    // Измерение одного варианта
    private static async Task<ExperimentResult> MeasureAsync(
        bool optimized)
    {
        await using var connection =
            new SqliteConnection("Data Source=:memory:");

        await connection.OpenAsync();

        var counter = new SqlCommandCounter();

        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseSqlite(connection)
                .AddInterceptors(counter)
                .Options;

        await using (var context =
            new ApplicationDbContext(options))
        {
            await PrepareDatabaseAsync(context);
        }

        counter.Reset();

        var stopwatch = Stopwatch.StartNew();

        for (int i = 0; i < Operations; i++)
        {
            await using var context =
                new ApplicationDbContext(options);

            string? result = await ExecuteAsync(
                context,
                optimized,
                1,
                2,
                StartDate.AddDays(i));

            if (result != null)
            {
                throw new Exception(result);
            }
        }

        stopwatch.Stop();

        int readQueries = counter.ReadCount;

        await using var verificationContext =
            new ApplicationDbContext(options);

        int created = await verificationContext.Appointments
            .CountAsync();

        if (created != Operations)
        {
            throw new Exception(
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
        await using var connection =
            new SqliteConnection("Data Source=:memory:");

        await connection.OpenAsync();

        var options =
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseSqlite(connection)
                .Options;

        await using var context =
            new ApplicationDbContext(options);

        await PrepareDatabaseAsync(context);

        var results = new List<string>();

        async Task Check(
            string scenario,
            int clientId,
            int psychologistId,
            DateTime date,
            bool expectedSuccess)
        {
            int before =
                await context.Appointments.CountAsync();

            string? result = await ExecuteAsync(
                context,
                optimized,
                clientId,
                psychologistId,
                date);

            int after =
                await context.Appointments.CountAsync();

            bool success = result == null;

            if (success != expectedSuccess)
            {
                throw new Exception(
                    $"Incorrect behavior: {scenario}");
            }

            int expectedCount =
                before + (expectedSuccess ? 1 : 0);

            if (after != expectedCount)
            {
                throw new Exception(
                    $"Incorrect database state: {scenario}");
            }

            if (expectedSuccess)
            {
                bool exists = await context.Appointments
                    .AnyAsync(a =>
                        a.UserId == clientId &&
                        a.PsychologistId == psychologistId &&
                        a.AppointmentDate == date &&
                        a.Status == "Confirmed");

                if (!exists)
                {
                    throw new Exception(
                        $"Incorrect appointment: {scenario}");
                }
            }

            results.Add(
                $"{scenario}: {result ?? "SUCCESS"}; count={after}");
        }

        await Check(
            "Missing client",
            999, 2, StartDate, false);

        await Check(
            "Wrong client role",
            2, 2, StartDate, false);

        await Check(
            "Missing psychologist",
            1, 999, StartDate, false);

        await Check(
            "Wrong psychologist role",
            1, 1, StartDate, false);

        await Check(
            "Invalid time",
            1, 2, StartDate.Date.AddHours(9), false);

        await Check(
            "Invalid minutes",
            1, 2, StartDate.AddMinutes(30), false);

        await Check(
            "Past date",
            1, 2, StartDate.AddDays(-2), false);

        await Check(
            "Valid appointment",
            1, 2, StartDate, true);

        await Check(
            "Occupied slot",
            1, 2, StartDate, false);

        // Доведение количества записей до пяти
        for (int i = 1; i <= 4; i++)
        {
            await Check(
                $"Appointment {i + 1}",
                1, 2, StartDate.AddHours(i), true);
        }

        await Check(
            "Daily limit",
            1, 2, StartDate.AddHours(5), false);

        return results.ToArray();
    }

    public static async Task RunAsync()
    {
        CultureInfo.CurrentCulture =
            CultureInfo.InvariantCulture;

        Console.WriteLine("AppointmentService experiment");
        Console.WriteLine($"Runtime: {Environment.Version}");
        Console.WriteLine("Database: SQLite in-memory");
        Console.WriteLine($"Operations per run: {Operations}");
        Console.WriteLine($"Warmups: {Measurement.Warmups}");
        Console.WriteLine($"Repeats: {Measurement.Repeats}");

        // Проверка эквивалентности
        string[] baselineChecks =
            await VerifyAsync(false);

        string[] optimizedChecks =
            await VerifyAsync(true);

        if (!baselineChecks.SequenceEqual(optimizedChecks))
        {
            throw new Exception(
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
            await MeasureAsync(false);
            await MeasureAsync(true);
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
                    await MeasureAsync(useOptimized);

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
        Console.WriteLine("Performance results:");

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
            $"Query reduction: {(queriesReduced ? "PASS" : "FAIL")}");

        bool hypothesisConfirmed =
            improvement >= 10 && queriesReduced;

        Console.WriteLine(
            $"Hypothesis criteria: " +
            $"{(hypothesisConfirmed ? "PASS" : "FAIL")}");

        Directory.CreateDirectory("results");

        string path = Path.GetFullPath(
            "results/appointment-results.csv");

        File.WriteAllLines(path, csv);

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