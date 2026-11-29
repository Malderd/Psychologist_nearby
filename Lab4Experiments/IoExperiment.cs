using System.Diagnostics;
using System.Globalization;

namespace Lab4Experiments;

public static class IoExperiment
{
    private const int FileSize = 32 * 1024 * 1024;
    private const int BufferSize = 64 * 1024;

    private static readonly int[] Degrees =
        { 1, 2, 4, 8, 16 };

    private static readonly string FilePath =
        Path.Combine("results", "io-test.bin");

    private static void PrepareFile()
    {
        Directory.CreateDirectory("results");

        byte[] data = new byte[FileSize];

        new Random(42).NextBytes(data);

        File.WriteAllBytes(FilePath, data);
    }

    // Синхронное чтение
    private static byte[] Sequential()
    {
        byte[] result = new byte[FileSize];

        using var stream = new FileStream(
            FilePath,
            FileMode.Open,
            FileAccess.Read,
            FileShare.Read,
            BufferSize);

        stream.ReadExactly(result);

        return result;
    }

    // Асинхронное чтение отдельной части
    private static async Task ReadPartAsync(
        byte[] result, int start, int length)
    {
        await using var stream = new FileStream(
            FilePath,
            FileMode.Open,
            FileAccess.Read,
            FileShare.Read,
            BufferSize,
            FileOptions.Asynchronous);

        stream.Seek(start, SeekOrigin.Begin);

        await stream.ReadExactlyAsync(
            result.AsMemory(start, length));
    }

    // Конкурентное чтение
    private static async Task<byte[]> Concurrent(
        int workers)
    {
        byte[] result = new byte[FileSize];

        Task[] tasks = new Task[workers];

        for (int i = 0; i < workers; i++)
        {
            int start = i * FileSize / workers;
            int end = (i + 1) * FileSize / workers;

            tasks[i] = ReadPartAsync(
                result, start, end - start);
        }

        await Task.WhenAll(tasks);

        return result;
    }

    public static async Task RunAsync()
    {
        CultureInfo.CurrentCulture =
            CultureInfo.InvariantCulture;

        PrepareFile();

        Console.WriteLine("I/O-bound experiment");
        Console.WriteLine($"Runtime: {Environment.Version}");
        Console.WriteLine(
            $"Logical processors: {Environment.ProcessorCount}");

        Console.WriteLine("File size: 32 MiB");
        Console.WriteLine("Buffer size: 64 KiB");
        Console.WriteLine("Cache state: warm");
        Console.WriteLine($"Warmups: {Measurement.Warmups}");
        Console.WriteLine($"Repeats: {Measurement.Repeats}");

        // Проверка корректности
        byte[] expected = Sequential();

        foreach (int degree in Degrees)
        {
            byte[] actual = await Concurrent(degree);

            if (!expected.SequenceEqual(actual))
            {
                throw new Exception(
                    $"Incorrect data for c={degree}");
            }
        }

        Console.WriteLine("I/O verification: PASS");

        var variants =
            new List<(string Name, int C, Func<Task> Work)>
            {
                ("Synchronous", 1, () =>
                {
                    Sequential();
                    return Task.CompletedTask;
                })
            };

        foreach (int degree in Degrees)
        {
            int c = degree;

            variants.Add(("Concurrent", c, async () =>
            {
                await Concurrent(c);
            }
            ));
        }

        // Прогрев
        for (int i = 0; i < Measurement.Warmups; i++)
        {
            foreach (var variant in variants)
            {
                await variant.Work();
            }
        }

        double[][] times = variants
            .Select(_ => new double[Measurement.Repeats])
            .ToArray();

        var csv = new List<string>
        {
            "Variant;Concurrency;Repeat;TimeMs"
        };

        // Измерения с чередованием вариантов
        for (int repeat = 0;
             repeat < Measurement.Repeats;
             repeat++)
        {
            for (int offset = 0;
                 offset < variants.Count;
                 offset++)
            {
                int i = (repeat + offset) % variants.Count;

                var variant = variants[i];

                var stopwatch = Stopwatch.StartNew();

                await variant.Work();

                stopwatch.Stop();

                double time =
                    stopwatch.Elapsed.TotalMilliseconds;

                times[i][repeat] = time;

                csv.Add(
                    $"{variant.Name};{variant.C};" +
                    $"{repeat + 1};{time:F6}");
            }
        }

        double baseline = Measurement.Median(times[0]);

        Console.WriteLine();
        Console.WriteLine("Results:");

        for (int i = 0; i < variants.Count; i++)
        {
            var variant = variants[i];

            double median = Measurement.Median(times[i]);

            double throughput =
                32.0 / (median / 1000.0);

            double speedup = baseline / median;

            Console.WriteLine(
                $"{variant.Name} c={variant.C}: " +
                $"min={times[i].Min():F3} ms; " +
                $"median={median:F3} ms; " +
                $"max={times[i].Max():F3} ms; " +
                $"spread={Measurement.Spread(times[i]):F3}; " +
                $"throughput={throughput:F3} MiB/s; " +
                $"speedup={speedup:F3}");
        }

        string path = Path.GetFullPath(
            "results/io-results.csv");

        File.WriteAllLines(path, csv);

        File.Delete(FilePath);

        Console.WriteLine($"CSV saved: {path}");
    }
}