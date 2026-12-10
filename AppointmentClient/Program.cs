
using AppointmentClient;
using System;
using System.Buffers.Binary;
using System.IO.Pipes;
using System.Text;

const string PipeName = "appointment_pz03";

bool keepOpen = args.Contains("--keep-open");
bool testClose = args.Contains("--test-close");

Console.WriteLine(Resources.ClientStarted);
Console.WriteLine($"PID: {Environment.ProcessId}");
Console.WriteLine(Resources.PipeNameFormat, PipeName);

using var client = new NamedPipeClientStream(
    ".",
    PipeName,
    PipeDirection.Out,
    PipeOptions.None);

try
{
    Console.WriteLine(Resources.ConnectingToWorker);
    client.Connect(10000);

    Console.WriteLine(Resources.ConnectionEstablished);

    if (testClose)
    {
        SendMessage(client, "Тестовое сообщение №1");

        Console.WriteLine(Resources.WaitingForPipeClose);

        Thread.Sleep(700);

        try
        {
            SendMessage(client, "Тестовое сообщение №2");

            Console.WriteLine(Resources.SecondMessageSent);
        }
        catch (IOException ex)
        {
            Console.WriteLine(
                $"Канал закрыт или недоступен: {ex.Message}");
        }
    }
    else if (keepOpen)
    {
        Console.WriteLine(Resources.EnterMessage);

        while (true)
        {
            Console.Write(Resources.InputPrompt);

            string? text = Console.ReadLine();

            if (string.IsNullOrWhiteSpace(text))
                break;

            SendMessage(client, text);

            Console.WriteLine(Resources.MessageSent);
        }
    }
    else
    {
        SendMessage(
            client,
            "Создана тестовая запись на приём к психологу.");

        SendMessage(
            client,
            "Дата и время приёма: 25.11.2026 15:00");

        SendMessage(
            client,
            "Статус записи: ожидает подтверждения");

        Console.WriteLine(Resources.ThreeMessagesSent);
    }
}
catch (TimeoutException)
{
    Console.WriteLine(Resources.ConnectionTimeout);
}
catch (IOException ex)
{
    Console.WriteLine($"Ошибка передачи данных: {ex.Message}");
}

Console.WriteLine(Resources.ClientCompleted);

static void SendMessage(
    Stream stream,
    string text,
    int maxLength = 1024)
{
    byte[] data = Encoding.UTF8.GetBytes(text);

    if (data.Length > maxLength)
    {
        throw new InvalidDataException(
            "Сообщение превышает 1024 байта.");
    }

    byte[] header = new byte[4];

    BinaryPrimitives.WriteInt32LittleEndian(
        header,
        data.Length);

    stream.Write(header, 0, header.Length);
    stream.Write(data, 0, data.Length);
    stream.Flush();
}
