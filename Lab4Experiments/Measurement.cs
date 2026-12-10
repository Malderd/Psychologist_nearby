using System.Diagnostics;

namespace Lab4Experiments;

internal static class Measurement
{
    public const int Warmups = 2;
    public const int Repeats = 5;

    public static double Measure(Action action)
    {
        ArgumentNullException.ThrowIfNull(action);
        Stopwatch stopwatch = Stopwatch.StartNew();

        action();

        stopwatch.Stop();

        return stopwatch.Elapsed.TotalMilliseconds;
    }

    public static double Median(double[] values)
    {
        ArgumentNullException.ThrowIfNull(values);
        double[] sorted = values.OrderBy(x => x).ToArray();

        int middle = sorted.Length / 2;

        return sorted.Length % 2 == 0
            ? (sorted[middle - 1] + sorted[middle]) / 2
            : sorted[middle];
    }

    public static double Spread(double[] values)
    {
        double median = Median(values);

        return median == 0
            ? 0
            : (values.Max() - values.Min()) / median;
    }
}