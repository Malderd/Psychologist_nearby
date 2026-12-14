using System.Data.Common;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Lab4Experiments;

internal sealed class SqlCommandCounter : DbCommandInterceptor
{
    public int ReadCount { get; private set; }

    public void Reset()
    {
        ReadCount = 0;
    }

    public override ValueTask<InterceptionResult<DbDataReader>>
        ReaderExecutingAsync(
            DbCommand command,
            CommandEventData eventData,
            InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);
        if (command.CommandText.TrimStart().StartsWith(
            "SELECT", StringComparison.OrdinalIgnoreCase))
        {
            ReadCount++;
        }

        return base.ReaderExecutingAsync(
            command, eventData, result, cancellationToken);
    }
}