using System.Diagnostics;
using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using MySqlConnector;
using Psychologist_nearby.Data;
using Psychologist_nearby.Services;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
var cs = new MySqlConnectionStringBuilder(Environment.GetEnvironmentVariable("PZ06_CONNECTION") ?? "");
if (cs.Server != "127.0.0.1" || cs.Port != 33080 || cs.Database != "pz06db")
    throw new InvalidOperationException("Only isolated PZ06 database allowed");
cs.ConnectionTimeout = 5;
cs.DefaultCommandTimeout = 10;
cs.MaximumPoolSize = 50;
var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> {
    ["B10:TestKeyV1"] = Environment.GetEnvironmentVariable("PZ06_KEY")
}).Build();
var crypto = new EncryptionService(config);
var options = new DbContextOptionsBuilder<ApplicationDbContext>()
    .UseMySql(cs.ConnectionString, new MySqlServerVersion(new Version(8,0,46))).Options;
var day = DateTime.ParseExact(Environment.GetEnvironmentVariable("PZ06_DATE")!, "yyyy-MM-dd", CultureInfo.InvariantCulture);
var expected = Enumerable.Range(12,8).ToArray();
var version = args[0];
var phase = args[1];
using var process = Process.GetCurrentProcess();
using var raw = new StreamWriter($"{version}-{phase}.csv");
raw.WriteLine("version,mode,run,request,ms,correct,error");

async Task<(double ms, bool ok, string error)> One(int i)
{
    var sw = Stopwatch.StartNew();
    try
    {
        await using var db = new ApplicationDbContext(options, crypto);
        var svc = new AppointmentService(db, NullLogger<AppointmentService>.Instance);
        var hours = await svc.GetAvailableHoursAsync(i % 20 + 1, 21, day);
        return (sw.Elapsed.TotalMilliseconds, hours.SequenceEqual(expected), "none");
    }
    catch (Exception ex) { return (sw.Elapsed.TotalMilliseconds, false, ex.GetType().Name); }
}

async Task<bool> Series(string mode, int run, int count, bool parallel)
{
    process.Refresh();
    long peak = process.WorkingSet64;
    var cpuStart = process.TotalProcessorTime;
    var wall = Stopwatch.StartNew();
    using var stop = new CancellationTokenSource();
    var monitor = Task.Run(async () => {
        while (!stop.IsCancellationRequested) {
            process.Refresh();
            peak = Math.Max(peak, process.WorkingSet64);
            await Task.Delay(10);
        }
    });
    var rows = new List<(double ms, bool ok, string error)>();
    if (parallel) rows.AddRange(await Task.WhenAll(Enumerable.Range(0,count).Select(One)));
    else for (int i=0; i<count; i++) rows.Add(await One(i));
    wall.Stop();
    stop.Cancel();
    await monitor;
    process.Refresh();
    peak = Math.Max(peak, process.WorkingSet64);
    double cpu = (process.TotalProcessorTime-cpuStart).TotalMilliseconds / wall.Elapsed.TotalMilliseconds / Environment.ProcessorCount * 100;
    var sorted = rows.Select(x=>x.ms).OrderBy(x=>x).ToArray();
    double mean = sorted.Average();
    double sd = Math.Sqrt(sorted.Select(x=>Math.Pow(x-mean,2)).Average());
    double p95 = sorted[(int)Math.Ceiling(count*0.95)-1];
    int ok = rows.Count(x=>x.ok);
    for(int i=0; i<rows.Count; i++) raw.WriteLine($"{version},{mode},{run},{i+1},{rows[i].ms:F3},{rows[i].ok},{rows[i].error}");
    raw.Flush();
    Console.WriteLine($"{version} {mode} #{run}: OK={ok}/{count} mean={mean:F2}ms SD={sd:F2}ms p95={p95:F2}ms max={sorted[^1]:F2}ms rate={count/wall.Elapsed.TotalSeconds:F2}/s CPU={cpu:F1}% RAMpeak={peak/1048576.0:F1}MiB");
    return ok==count && p95<=2000;
}

for(int i=0; i<5; i++) if (!(await One(i)).ok) throw new Exception("Warmup failed");
Console.WriteLine($"Version={version}; date={day:yyyy-MM-dd}; expected=12..19; warmup=5; cores={Environment.ProcessorCount}");
if (phase == "measure") {
    for(int r=1; r<=3; r++) await Series("base",r,20,false);
    for(int r=1; r<=3; r++) await Series("load",r,20,true);
} else if (phase == "stress") {
    foreach(var n in new[]{20,40,80,120}) if (!await Series("stress",n,n,true)) { Console.WriteLine("STOP: criterion not met"); break; }
    await Series("recovery",1,20,false);
}
