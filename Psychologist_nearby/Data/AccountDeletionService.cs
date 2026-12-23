using Microsoft.EntityFrameworkCore;
using Psychologist_nearby.Data;

namespace Psychologist_nearby.Services;

public sealed class AccountDeletionService(IDbContextFactory<ApplicationDbContext> factory)
{
    public async Task<bool> DeleteAsync(int id, string password)
    {
        if (string.IsNullOrEmpty(password) || password.Length > 1024) return false;

        await using var db = await factory.CreateDbContextAsync();
        var client = await db.Users.AsNoTracking()
            .Where(u => u.Id == id && u.Role.Name == "Client")
            .Select(u => new { u.PasswordHash, u.RoleId })
            .SingleOrDefaultAsync();

        if (client is null || !BCrypt.Net.BCrypt.Verify(password, client.PasswordHash))
            return false;

        await using var tx = await db.Database.BeginTransactionAsync();
        var locked = await db.Users.FromSqlInterpolated(
            $"SELECT * FROM Users WHERE Id = {id} FOR UPDATE").AsNoTracking().ToListAsync();
        var current = locked.SingleOrDefault();
        if (current is null || current.RoleId != client.RoleId ||
            current.PasswordHash != client.PasswordHash ||
            !await db.Roles.AnyAsync(r => r.Id == current.RoleId && r.Name == "Client"))
            return false;

        await db.Appointments.Where(a => a.UserId == id).ExecuteDeleteAsync();
        await db.Reviews.Where(r => r.UserId == id).ExecuteDeleteAsync();
        await db.TestResults.Where(r => r.UserId == id).ExecuteDeleteAsync();
        await db.TestProgress.Where(p => p.UserId == id).ExecuteDeleteAsync();
        if (await db.Users.Where(u => u.Id == id).ExecuteDeleteAsync() != 1)
            throw new InvalidOperationException("Не удалось удалить клиента.");

        await tx.CommitAsync();
        return true;
    }
}