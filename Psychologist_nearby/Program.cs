using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Components.Authorization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using MySqlConnector;
using Psychologist_nearby.Components;
using Psychologist_nearby.Data;
using Psychologist_nearby.Services;
using System.Security.Cryptography;
using System;
using System.Security.Claims;



var builder = WebApplication.CreateBuilder(args);
var assemblyVersion = typeof(Program).Assembly
    .GetName().Version?.ToString() ?? "unknown";
var environment = builder.Environment.EnvironmentName;
Console.WriteLine($"[START] Psychologist_nearby version={assemblyVersion}, env={environment}");
// 1. Подключаем Razor Components и Blazor
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

// 2. Настраиваем кастомное состояние авторизации для Blazor
builder.Services.AddCascadingAuthenticationState();
builder.Services.AddOptions();
builder.Services.AddAuthorizationCore();
builder.Services.AddScoped<TestingService>();
builder.Services.AddSingleton<EncryptionService>();
builder.Services.AddScoped<AccountDeletionService>();
builder.Services.AddScoped<AuthenticationStateProvider, AccountStateProvider>();
builder.Services.AddScoped<AppointmentService>();
builder.Services.AddScoped<IScoreInterpreter, RangeScoreInterpreter>();
builder.Services.AddScoped<IAuthValidator, RegexAuthValidator>();
// builder.Services.AddScoped<IAuthValidator, FixedAuthValidator>();
builder.Services.AddTransient<EmailSender>();

// 3. Настраиваем Cookie-аутентификацию (без Identity)
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "PsychologistNearby.Auth";
        options.LoginPath = "/Account/Login";
        options.AccessDeniedPath = "/Account/AccessDenied";
        options.ExpireTimeSpan = TimeSpan.FromDays(7);
        options.Events.OnValidatePrincipal = async ctx =>
        {
            var value = ctx.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(value, out int id))
            {
                var factory = ctx.HttpContext.RequestServices
                    .GetRequiredService<IDbContextFactory<ApplicationDbContext>>();
                await using var db = await factory.CreateDbContextAsync();
                if (await db.Users.AnyAsync(u => u.Id == id)) return;
            }
            ctx.RejectPrincipal();
            await ctx.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        };
    });

// 4. Подключаем DbContext для MySQL (Pomelo)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Не задана строка подключения к базе данных."
    );
}
else {
    Console.WriteLine($"[DB] Connection string detected, length={connectionString.Length}");

}

bool databaseAvailable = true;
ServerVersion serverVersion;
try
{
    serverVersion = await ServerVersion
        .AutoDetectAsync(connectionString)
        .ConfigureAwait(false);
    // Проверка подключения к базе данных
    await using var checkConnection =
        new MySqlConnection(connectionString);

    await checkConnection.OpenAsync();

    await using var command = new MySqlCommand(
        "SELECT DATABASE(), CURRENT_USER();",
        checkConnection);

    await using var reader = await command.ExecuteReaderAsync();

    if (await reader.ReadAsync())
    {
        Console.ForegroundColor = ConsoleColor.Green;

        Console.WriteLine($"[БД] База данных: {reader.GetString(0)}");
        Console.WriteLine($"[БД] Пользователь: {reader.GetString(1)}");

        Console.ResetColor();
    }
}
catch (MySqlException ex)
{
    Console.ForegroundColor = ConsoleColor.Red;
    Console.WriteLine($"[ОШИБКА БД]: Не удалось подключиться к базе данных при старте: {ex.Message}");
    Console.ResetColor();

    databaseAvailable = false;
    var settings = new MySqlConnectionStringBuilder(connectionString);
    if (settings.Server == "127.0.0.1" && settings.Port == 3307)
    {
        Console.Error.WriteLine("Запустите connect-db.bat, дождитесь сообщения «ПОДКЛЮЧЕНИЕ УСТАНОВЛЕНО» и перезапустите приложение.");
    }

    serverVersion = new MySqlServerVersion(new Version(8, 0, 30));
}

builder.Services.AddDbContextFactory<ApplicationDbContext>(options =>
    options.UseMySql(connectionString, serverVersion));

builder.Services.AddDatabaseDeveloperPageExceptionFilter();

builder.Services.AddAntiforgery();

// Обработка заголовков обратного прокси Nginx
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor |
        ForwardedHeaders.XForwardedProto;
});  

var app = builder.Build();
app.UseForwardedHeaders();

if (databaseAvailable && app.Environment.IsDevelopment()
    && app.Configuration.GetValue<bool>("SeedDemoAccounts"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider
        .GetRequiredService<ApplicationDbContext>();

    var testAccounts = new (string Email, string Name, string Surname, int RoleId)[]
    {
        ("test@test.ru", "Наталия", "Паэглис", 2),
        ("test1@test.ru", "Тестовый", "Пользователь", 1)
    };

    foreach (var account in testAccounts)
    {
        if (await db.Users.AnyAsync(u => u.Email == account.Email).ConfigureAwait(false))
        {
            continue;
        }

        db.Users.Add(new User
        {
            Name = account.Name,
            Surname = account.Surname,
            Email = account.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("1"),
            RoleId = account.RoleId
        });
    }

    await db.SaveChangesAsync().ConfigureAwait(false);
}

app.MapPost("/Account/Logout", async (HttpContext context) =>
{
    await context.SignOutAsync(
    CookieAuthenticationDefaults.AuthenticationScheme)
    .ConfigureAwait(false);

    return Results.Redirect("/");
});

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseMigrationsEndPoint();
}
else
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

// Включаем аутентификацию и авторизацию
app.UseAuthentication();
app.UseAuthorization();

app.UseAntiforgery();
app.MapPost("/Account/Delete", async (HttpContext http, IAntiforgery antiforgery,
    AccountDeletionService deletion, ILogger<AccountDeletionService> log) =>
{
    if (!http.Request.HasFormContentType || !await antiforgery.IsRequestValidAsync(http))
        return Results.BadRequest("Обновите страницу и повторите попытку.");

    if (!int.TryParse(http.User.FindFirstValue(ClaimTypes.NameIdentifier), out int id))
        return Results.Forbid();

    var form = await http.Request.ReadFormAsync();
    if (form["confirm"] != "yes")
        return Results.BadRequest("Подтвердите удаление.");

    try
    {
        if (!await deletion.DeleteAsync(id, form["password"].ToString()))
            return Results.LocalRedirect("/Account/PersonalAccount?deleteError=password");
    }
    catch (Exception ex)
    {
        log.LogError(ex, "Ошибка при удалении аккаунта клиента");
        return Results.LocalRedirect("/Account/PersonalAccount?deleteError=failed");
    }

    await http.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    return Results.LocalRedirect("/?accountDeleted=true");
}).RequireAuthorization(policy => policy.RequireAuthenticatedUser().RequireRole("Client"));

app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

// Вывод регламента разработки
var reglamentPath = Path.Combine(app.Environment.ContentRootPath, "..", "reglament.txt");
if (File.Exists(reglamentPath))
{
    Console.ForegroundColor = ConsoleColor.Cyan;
    Console.WriteLine(Psychologist_nearby.Resources.ConsoleSeparator);
    Console.WriteLine(Psychologist_nearby.Resources.DevelopmentRegulationsTitle);
    Console.WriteLine(Psychologist_nearby.Resources.ConsoleSeparator);
    Console.ResetColor();

    var reglament = await File
    .ReadAllTextAsync(reglamentPath)
    .ConfigureAwait(false);

    Console.WriteLine(reglament);

    Console.ForegroundColor = ConsoleColor.Cyan;
    Console.WriteLine(Psychologist_nearby.Resources.ConsoleSeparator);
    Console.ResetColor();
}
else
{
    Console.ForegroundColor = ConsoleColor.Yellow;
    Console.WriteLine($"[Предупреждение]: Файл регламента не найден по пути: {reglamentPath}\n");
    Console.ResetColor();
}
Console.WriteLine(Psychologist_nearby.Resources.ApplicationReady);

await app.RunAsync().ConfigureAwait(false);