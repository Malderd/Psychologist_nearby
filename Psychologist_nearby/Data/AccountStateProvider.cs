using Microsoft.AspNetCore.Components.Authorization;
using Microsoft.AspNetCore.Components.Server;
using Microsoft.EntityFrameworkCore;
using Psychologist_nearby.Data;
using System.Security.Claims;

namespace Psychologist_nearby.Services;

public sealed class AccountStateProvider(
    ILoggerFactory loggerFactory, IDbContextFactory<ApplicationDbContext> factory)
    : RevalidatingServerAuthenticationStateProvider(loggerFactory)
{
    protected override TimeSpan RevalidationInterval => TimeSpan.FromSeconds(30);

    protected override async Task<bool> ValidateAuthenticationStateAsync(
        AuthenticationState state, CancellationToken token)
    {
        if (!int.TryParse(state.User.FindFirstValue(ClaimTypes.NameIdentifier), out int id))
            return false;
        await using var db = await factory.CreateDbContextAsync(token);
        return await db.Users.AnyAsync(u => u.Id == id, token);
    }
}