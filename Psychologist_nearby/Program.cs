using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using MySqlConnector;
using Psychologist_nearby.Components;
using Psychologist_nearby.Data;
using Psychologist_nearby.Services;
using Microsoft.AspNetCore.HttpOverrides;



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

ServerVersion serverVersion;
try
{
    serverVersion = await ServerVersion
        .AutoDetectAsync(connectionString)
        .ConfigureAwait(false);
}
catch (MySqlException ex)
{
    Console.ForegroundColor = ConsoleColor.Red;
    Console.WriteLine($"[ОШИБКА БД]: Не удалось подключиться к базе данных при старте: {ex.Message}");
    Console.ResetColor();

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

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider
        .GetRequiredService<ApplicationDbContext>();

    // Проверяем, существует ли тестовый пользователь
    bool userExists = await db.Users
    .AnyAsync(u => u.Email == "test@test.ru")
    .ConfigureAwait(false);

    if (!userExists)
    {
        // Получаем роль Client
        var role = await db.Roles
    .FirstOrDefaultAsync(r => r.Name == "Client")
    .ConfigureAwait(false);

        if (role == null)
        {
            throw new InvalidOperationException("Роль Client не найдена!");
        }

        var testUser = new User
        {
            Name = "Костя",
            Email = "test@test.ru",

            // Хешируем пароль через BCrypt
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("1"),

            RoleId = role.Id
        };

        db.Users.Add(testUser);
        await db.SaveChangesAsync().ConfigureAwait(false);
    }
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