using Lab4Experiments;

switch (args.FirstOrDefault())
{
    case "cpu":
        CpuExperiment.Run();
        break;

    case "io":
        await IoExperiment.RunAsync();
        break;

    case "race":
        RaceExperiment.Run();
        break;

    case "appointment":
        await AppointmentExperiment.RunAsync();
        break;

    default:
        Console.WriteLine(
            "Available experiments: cpu, io, race, appointment");
        break;
}