using System.Globalization;

namespace Lab4Experiments;

internal static class CpuExperiment
{
    private const int Size = 400_000;

    private static readonly int[] Degrees =
        { 1, 2, 4, 8, 16 };

    private static double Calculate(int index)
    {
        double value = index + 1;

        for (int i = 0; i < 100; i++)
        {
            value = Math.Sin(value)
                  * Math.Cos(value + 0.1)
                  + 1.001;
        }

        return value;
    }

    private static double[] Sequential()
    {
        double[] result = new double[Size];

        for (int i = 0; i < Size; i++)
        {
            result[i] = Calculate(i);
        }

        return result;
    }

    private static double[] ParallelVersion(int workers)
    {
        double[] result = new double[Size];

        Parallel.For(
            0,
            workers,
            new ParallelOptions
            {
                MaxDegreeOfParallelism = workers
            },
            worker =>
            {
                int start = worker * Size / workers;
                int end = (worker + 1) * Size / workers;

                for (int i = start; i < end; i++)
                {
                    result[i] = Calculate(i);
                }
            });

        return result;
    }

    public static void Run()
    {
        CultureInfo.CurrentCulture =
            CultureInfo.InvariantCulture;

        Console.WriteLine(Resources.CpuExperimentTitle);
        Console.WriteLine($"Runtime: {Environment.Version}");
        Console.WriteLine($"OS: {Environment.OSVersion}");
        Console.WriteLine(
            $"Logical processors: {Environment.ProcessorCount}");

        Console.WriteLine($"Array size: {Size}");
        Console.WriteLine($"Warmups: {Measurement.Warmups}");
        Console.WriteLine($"Repeats: {Measurement.Repeats}");

        // Проверка корректности
        double[] expected = Sequential();

        foreach (int degree in Degrees)
        {
            if (!expected.SequenceEqual(ParallelVersion(degree)))
            {
                throw new InvalidOperationException(
    $"Incorrect result for p={degree}");
            }
        }

        Console.WriteLine(Resources.CpuCorrectnessPassed);

        var variants = new List<(string Name, int P, Action Work)>
        {
            ("Sequential", 1, () => Sequential())
        };

        foreach (int degree in Degrees)
        {
            int p = degree;

            variants.Add(
                ("Parallel", p, () => ParallelVersion(p)));
        }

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
            "Variant;Workers;Repeat;TimeMs"
        };

        // Чередование вариантов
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

                double time = Measurement.Measure(variant.Work);

                times[i][repeat] = time;

                csv.Add(
                    $"{variant.Name};{variant.P};" +
                    $"{repeat + 1};{time:F6}");
            }
        }

        double baseline = Measurement.Median(times[0]);

        Console.WriteLine();
        Console.WriteLine(Resources.CpuResults);

        for (int i = 0; i < variants.Count; i++)
        {
            var variant = variants[i];

            double median = Measurement.Median(times[i]);
            double speedup = baseline / median;
            double efficiency = speedup / variant.P;

            double amdahl = variant.P > 1
                ? (1 / speedup - 1.0 / variant.P)
                  / (1 - 1.0 / variant.P)
                : double.NaN;

            Console.WriteLine(
                $"{variant.Name} p={variant.P}: " +
                $"min={times[i].Min():F3} ms; " +
                $"median={median:F3} ms; " +
                $"max={times[i].Max():F3} ms; " +
                $"spread={Measurement.Spread(times[i]):F3}; " +
                $"speedup={speedup:F3}; " +
                $"efficiency={efficiency:F3}; " +
                $"Amdahl fraction={amdahl:F3}");
        }

        Directory.CreateDirectory("results");

        string path = Path.GetFullPath(
            "results/cpu-results.csv");

        File.WriteAllLines(path, csv);

        Console.WriteLine($"CSV saved: {path}");
    }
}