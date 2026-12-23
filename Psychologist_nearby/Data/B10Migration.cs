using MySqlConnector;

namespace Psychologist_nearby.Services;

public static class B10Migration
{
    public static async Task RunAsync(
        string connectionString,
        EncryptionService encryption)
    {
        await using var connection =
            new MySqlConnection(connectionString);

        await connection.OpenAsync();

        await using var check = new MySqlCommand(
            "SELECT DATABASE()", connection);

        if ((string?)await check.ExecuteScalarAsync()
            != "psychologist_b10_test")
        {
            throw new InvalidOperationException(
                "Перенос разрешён только в тестовой БД B10.");
        }

        await using var engineCheck = new MySqlCommand(
            """
            SELECT COUNT(*) FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME IN ('Users','TestResults','TestProgress')
            AND ENGINE = 'InnoDB'
            """, connection);

        if (Convert.ToInt32(await engineCheck.ExecuteScalarAsync()) != 3)
        {
            throw new InvalidOperationException(
                "Не подтверждена поддержка транзакций.");
        }

        await using var transaction =
            await connection.BeginTransactionAsync();

        await CopyAsync("Users", "Phone", "PhoneEncrypted");
        await CopyAsync("TestResults", "TotalScore", "TotalScoreEncrypted");
        await CopyAsync("TestResults", "Interpretation", "InterpretationEncrypted");
        await CopyAsync("TestResults", "UserContact", "UserContactEncrypted");
        await CopyAsync("TestProgress", "AnswersJson", "AnswersJsonEncrypted");

        await transaction.CommitAsync();

        Console.WriteLine("[B10] Перенос завершён успешно.");

        async Task CopyAsync(
            string table, string source, string target)
        {
            var purpose = $"{table}.{source}";
            var rows = new List<(int Id, string? Original, string? Encrypted)>();

            await using (var read = new MySqlCommand(
                $"SELECT Id, CAST(`{source}` AS CHAR CHARACTER SET utf8mb4), " +
                $"`{target}` FROM `{table}` FOR UPDATE",
                connection, transaction))
            {
                await using var reader = await read.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    rows.Add((
                        reader.GetInt32(0),
                        reader.IsDBNull(1) ? null : reader.GetString(1),
                        reader.IsDBNull(2) ? null : reader.GetString(2)
                    ));
                }
            }

            int verified = 0;

            foreach (var row in rows)
            {
                if (row.Original is null && row.Encrypted is null)
                    continue;

                var encrypted = row.Encrypted;

                if (encrypted is null)
                {
                    encrypted = encryption.Encrypt(row.Original!, purpose);

                    var keepTime = table == "TestProgress"
                        ? ", TimeUpdated = TimeUpdated" : "";

                    await using var update = new MySqlCommand(
                        $"UPDATE `{table}` SET `{target}` = @encrypted" +
                        $"{keepTime} WHERE Id = @id AND `{target}` IS NULL",
                        connection, transaction);

                    update.Parameters.AddWithValue("@encrypted", encrypted);
                    update.Parameters.AddWithValue("@id", row.Id);

                    if (await update.ExecuteNonQueryAsync() != 1)
                        throw new InvalidOperationException("Ошибка переноса.");
                }

                await using var verify = new MySqlCommand(
                    $"SELECT `{target}` FROM `{table}` WHERE Id = @id",
                    connection, transaction);

                verify.Parameters.AddWithValue("@id", row.Id);

                if (await verify.ExecuteScalarAsync() is not string stored ||
                    encryption.Decrypt(stored, purpose) != row.Original)
                {
                    throw new InvalidOperationException(
                        $"Проверка {purpose} не пройдена.");
                }

                verified++;
            }

            Console.WriteLine(
                $"[B10] {purpose}: проверено {verified} из {rows.Count}");
        }
    }
}