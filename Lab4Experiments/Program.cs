using Lab4Experiments;

switch (args.FirstOrDefault())
{
    case "cpu":
        CpuExperiment.Run();
        break;

    case "io":
        await IoExperiment.RunAsync().ConfigureAwait(false);
        break;

    case "race":
        RaceExperiment.Run();
        break;

    case "appointment":
        await AppointmentExperiment.RunAsync().ConfigureAwait(false);
        break;

    default:
        Console.WriteLine(Resources.AvailableExperiments);
        break;
}