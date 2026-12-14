using System.Globalization;

namespace Lab4Experiments;

internal static class RaceExperiment
{
    private const int Workers = 8;
    private const int Iterations = 100_000;
    private const int Expected = Workers * Iterations;
    private const int RaceRepeats = 10;

    private static void ExecuteWorkers(Action<int> action)
    {
        using var start = new ManualResetEventSlim(false);

        Thread[] threads = new Thread[Workers];

        for (int i = 0; i < Workers; i++)
        {
            int worker = i;

            threads[i] = new Thread(() =>
            {
                start.Wait();
                action(worker);
            });

            threads[i].Start();
        }

        start.Set();

        foreach (Thread thread in threads)
        {
            thread.Join();
        }
    }

    // Вариант без синхронизации
    private static int UnsafeCounter()
    {
        int counter = 0;

        ExecuteWorkers(_ =>
        {
            for (int i = 0; i < Iterations; i++)
            {
                counter++;
            }
        });

        return counter;
    }

    // Вариант с блокировкой
    private static int LockedCounter()
    {
        int counter = 0;
        object sync = new object();

        ExecuteWorkers(_ =>
        {
            for (int i = 0; i < Iterations; i++)
            {
                lock (sync)
                {
                    counter++;
                }
            }
        });

        return counter;
    }

    // Вариант с локальными счётчиками
    private static int LocalCounters()
    {
        int[] results = new int[Workers];

        ExecuteWorkers(worker =>
        {
            int local = 0;

            for (int i = 0; i < Iterations; i++)
            {
                local++;
            }

            results[worker] = local;
        });

        return results.Sum();
    }

    public static void Run()
    {
        CultureInfo.CurrentCulture =
            CultureInfo.InvariantCulture;

        Console.WriteLine(Resources.RaceExperimentTitle);
        Console.WriteLine($"Workers: {Workers}");
        Console.WriteLine($"Iterations: {Iterations}");
        Console.WriteLine($"Expected result: {Expected}");

        Directory.CreateDirectory("results");

        var raceCsv = new List<string>
        {
            "Repeat;Expected;Actual;Correct"
        };

        int failures = 0;

        Console.WriteLine();
        Console.WriteLine(Resources.RaceUnsafeCounter);

        // Воспроизведение гонки данных
        for (int i = 0; i < RaceRepeats; i++)
        {
            int actual = UnsafeCounter();
            bool correct = actual == Expected;

            if (!correct)
            {
                failures++;
            }

            Console.WriteLine(
                $"Run {i + 1}: actual={actual}; " +
                $"result={(correct ? "PASS" : "FAIL")}");

            raceCsv.Add(
                $"{i + 1};{Expected};{actual};{correct}");
        }

        Console.WriteLine(
            $"Invariant violations: {failures}/{RaceRepeats}");

        Console.WriteLine(
            $"Failure rate: " +
            $"{100.0 * failures / RaceRepeats:F1}%");

        // Проверка корректных вариантов
        if (LockedCounter() != Expected ||
            LocalCounters() != Expected)
        {
            throw new InvalidOperationException("Correctness check failed");
        }

        Console.WriteLine();
        Console.WriteLine(Resources.RaceCorrectVariants);

        var variants =
            new (string Name, Func<int> Work)[]
            {
                ("Lock", LockedCounter),
                ("Local", LocalCounters)
            };

        // Прогрев
        for (int i = 0; i < Measurement.Warmups; i++)
        {
            foreach (var variant in variants)
            {
                variant.Work();
            }
        }

        double[][] times = variants
            .Select(_ => new double[Measurement.Repeats])
            .ToArray();

        var csv = new List<string>
        {
            "Variant;Repeat;TimeMs;Result"
        };

        // Измерение с чередованием вариантов
        for (int repeat = 0;
             repeat < Measurement.Repeats;
             repeat++)
        {
            for (int offset = 0;
                 offset < variants.Length;
                 offset++)
            {
                int i = (repeat + offset) % variants.Length;

                int result = 0;

                double time = Measurement.Measure(() =>
                {
                    result = variants[i].Work();
                });

                if (result != Expected)
                {
                    throw new InvalidOperationException("Incorrect result");
                }

                times[i][repeat] = time;

                csv.Add(
                    $"{variants[i].Name};{repeat + 1};" +
                    $"{time:F6};{result}");
            }
        }

        Console.WriteLine();
        Console.WriteLine(Resources.RacePerformanceResults);

        for (int i = 0; i < variants.Length; i++)
        {
            Console.WriteLine(
                $"{variants[i].Name}: " +
                $"min={times[i].Min():F3} ms; " +
                $"median={Measurement.Median(times[i]):F3} ms; " +
                $"max={times[i].Max():F3} ms; " +
                $"spread={Measurement.Spread(times[i]):F3}");
        }

        double ratio =
            Measurement.Median(times[0]) /
            Measurement.Median(times[1]);

        Console.WriteLine($"Lock / Local ratio: {ratio:F3}");

        File.WriteAllLines(
            "results/race-violations.csv", raceCsv);

        File.WriteAllLines(
            "results/race-results.csv", csv);

        Console.WriteLine(Resources.RaceCsvSaved);
    }
}