using Psychologist_nearby.Data;
using System.ComponentModel.DataAnnotations;
using System.Runtime.InteropServices;

namespace Psychologist_nearby.Tests;

public class AuthValidatorTests
{
    // П1: Email

    [Fact] // 1: обычный email нормализуется
    public void TryNormalizeEmail_ValidEmail_TrimsAndLowercases()
    {
        var ok = AuthValidator.TryNormalizeEmail("  TEST@Example.COM  ", out var normalized, out var error);
        Assert.True(ok);
        Assert.Equal("test@example.com", normalized);
        Assert.Null(error);
    }

    [Fact] // 2: null/пустой → ошибка
    public void TryNormalizeEmail_Empty_ReturnsError()
    {
        var ok = AuthValidator.TryNormalizeEmail("   ", out _, out var error);
        Assert.False(ok);
        Assert.NotNull(error);
    }

    [Fact] // 3: некорректный формат
    public void TryNormalizeEmail_InvalidFormat_ReturnsError()
    {
        var ok = AuthValidator.TryNormalizeEmail("not-an-email", out _, out var error);
        Assert.False(ok);
        Assert.NotNull(error);
    }

    [Fact] // 4: граница — длина > 100
    public void TryNormalizeEmail_TooLong_ReturnsError()
    {
        string local = new string('a', 95);
        string email = $"{local}@example.com";
        var ok = AuthValidator.TryNormalizeEmail(email, out _, out var error);
        Assert.False(ok);
        Assert.NotNull(error);
    }

    // П2: Пароль

    [Fact] // 5: корректный пароль
    public void IsPasswordValid_StrongPassword_ReturnsTrue()
    {
        var ok = AuthValidator.IsPasswordValid("Password123", out var error);

        Assert.True(ok);
        Assert.Null(error);
    }

    [Fact] // 6: граница — короче 8
    public void IsPasswordValid_TooShort_ReturnsFalse()
    {
        var ok = AuthValidator.IsPasswordValid("Abcdef1", out var error);

        Assert.False(ok);
        Assert.Equal("Пароль должен содержать от 8 до 40 символов",error);
    }

    [Fact] // 7: граница — длиннее 40
    public void IsPasswordValid_TooLong_ReturnsFalse()
    {
        string password = "A1" + new string('x', 39);

        Assert.Equal(41, password.Length);

        var ok = AuthValidator.IsPasswordValid(password, out var error);

        Assert.False(ok);
        Assert.Equal("Пароль должен содержать от 8 до 40 символов", error);
    }

    [Fact] // 8: без заглавной буквы
    public void IsPasswordValid_NoUppercase_ReturnsFalse()
    {
        var ok = AuthValidator.IsPasswordValid("password123", out var error);

        Assert.False(ok);
        Assert.Equal("Пароль должен содержать хотя бы одну заглавную букву", error);
    }

    [Fact] // 9: без специального символа
    public void IsPasswordValid_NoSpecialChar_ReturnsTrue()
    {
        var ok = AuthValidator.IsPasswordValid("Strong1231", out var error);

        Assert.True(ok);
        Assert.Null(error);
    }

    [Fact] // 10: с пробелом
    public void IsPasswordValid_WithSpace_ReturnsTrue()
    {
        var ok = AuthValidator.IsPasswordValid("Strong 123", out var error);

        Assert.True(ok);
        Assert.Null(error);
    }

    // П3: Совпадение паролей

    [Fact] // 11
    public void PasswordsMatch_Equal_ReturnsTrue()
    {
        Assert.True(AuthValidator.PasswordsMatch("Abc123!@", "Abc123!@"));
    }

    [Fact] // 12
    public void PasswordsMatch_Different_ReturnsFalse()
    {
        Assert.False(AuthValidator.PasswordsMatch("Abc123!@", "Xyz123!@"));
    }

    // П4: Телефон

    [Fact] // 13
    public void IsPhoneValid_CorrectFormat_ReturnsTrue()
    {
        Assert.True(AuthValidator.IsPhoneValid("+71234567890"));
    }

    [Fact] // 14
    public void IsPhoneValid_Empty_ReturnsTrue()
    {
        Assert.True(AuthValidator.IsPhoneValid(""));
    }

    [Fact] // 15
    public void IsPhoneValid_TenDigits_ReturnsFalse()
    {
        Assert.False(AuthValidator.IsPhoneValid("1234567890"));
    }

    // П5: Имя

    [Fact] // 16
    public void IsNameValid_RussianLetters_ReturnsTrue()
    {
        Assert.True(AuthValidator.IsNameValid("Константин"));
    }

    [Fact] // 17: с цифрой
    public void IsNameValid_WithDigit_ReturnsFalse()
    {
        Assert.False(AuthValidator.IsNameValid("Константин1"));
    }

    // П6: Фамилия

    [Fact] // 18
    public void IsSurnameValid_WithDash_ReturnsTrue()
    {
        Assert.True(AuthValidator.IsSurnameValid("Куликов-Петров"));
    }

    [Fact] // 19: с цифрой
    public void IsSurnameValid_WithDigit_ReturnsFalse()
    {
        Assert.False(AuthValidator.IsSurnameValid("Куликов2"));
    }

    // П7: Код подтверждения

    [Fact] // 20
    public void GenerateConfirmationCode_ReturnsSixDigitsInRange()
    {
        for (int i = 0; i < 20; i++)
        {
            var code = AuthValidator.GenerateConfirmationCode();
            Assert.Equal(6, code.Length);
            int value = int.Parse(code);
            Assert.InRange(value, 100000, 999999);
        }
    }

    // П8: EmptyToNull

    [Fact] // 21
    public void EmptyToNull_WhitespaceOnly_ReturnsNull()
    {
        Assert.Null(AuthValidator.EmptyToNull("   "));
    }

    [Fact] // 22
    public void EmptyToNull_WithSpaces_Trims()
    {
        Assert.Equal("Привет", AuthValidator.EmptyToNull("  Привет  "));
    }

    // BCrypt

    [Fact] // 23
    public void BCrypt_HashAndVerify_Works()
    {
        string password = "Test123!@#";
        string hash = BCrypt.Net.BCrypt.HashPassword(password);

        Assert.True(BCrypt.Net.BCrypt.Verify(password, hash));
        Assert.False(BCrypt.Net.BCrypt.Verify("Wrong123!", hash));
    }

    [Fact]
    public void IsPasswordValid_MaxLength40_ReturnsTrue()
    {
        string password = "A1" + new string('x', 38);

        Assert.Equal(40, password.Length);
        Assert.True(AuthValidator.IsPasswordValid(password, out _));
    }

    [Fact]
    public void RegexAuthValidator_MaxLength40_ReturnsTrue()
    {
        var validator = new RegexAuthValidator();

        string password = "A1" + new string('x', 38);

        Assert.Equal(40, password.Length);
        Assert.True(validator.IsPasswordValid(password, out _));
    }

    [Fact] // 26: пароль без цифры
    public void IsPasswordValid_NoDigit_ReturnsFalse()
    {
        var ok = AuthValidator.IsPasswordValid(
            "Password", out var error);

        Assert.False(ok);
        Assert.Equal(
            "Пароль должен содержать хотя бы одну цифру",
            error);
    }

    [Fact] // 27: пароль без строчных букв
    public void IsPasswordValid_NoLowercase_ReturnsTrue()
    {
        var ok = AuthValidator.IsPasswordValid(
            "PASSWORD123", out var error);

        Assert.True(ok);
        Assert.Null(error);
    }

    [Fact] // 28: минимальная допустимая длина
    public void IsPasswordValid_MinLength8_ReturnsTrue()
    {
        string password = "Abcdefg1";

        Assert.Equal(8, password.Length);

        var ok = AuthValidator.IsPasswordValid(
            password, out var error);

        Assert.True(ok);
        Assert.Null(error);
    }

    [Fact] // 29: пустой пароль
    public void IsPasswordValid_Empty_ReturnsFalse()
    {
        var ok = AuthValidator.IsPasswordValid(
            "", out var error);

        Assert.False(ok);
        Assert.Equal("Введите пароль", error);
    }

    [Fact] // 30: пароль равен null
    public void IsPasswordValid_Null_ReturnsFalse()
    {
        var ok = AuthValidator.IsPasswordValid(
            null, out var error);

        Assert.False(ok);
        Assert.Equal("Введите пароль", error);
    }

    [Fact]
    public void RegexEmail_ConsecutiveDots_ReturnsError()
    {
        var validator = new RegexAuthValidator();

        var result = validator.TryNormalizeEmail(
            "ivan..petrov@example.com",
            out var normalized,
            out var error);

        Assert.False(result);
        Assert.Equal(string.Empty, normalized);
        Assert.False(string.IsNullOrWhiteSpace(error));
    }
    [DllImport("EmailNative.dll",
    EntryPoint = "HasConsecutiveDots",
    CharSet = CharSet.Unicode,
    ExactSpelling = true)]
    private static extern int HasConsecutiveDots(
    [MarshalAs(UnmanagedType.LPWStr)] string text,
    nuint length);

    [WindowsTheory]
    [InlineData("", 0)]
    [InlineData(".", 0)]
    [InlineData("..", 1)]
    [InlineData(".a", 0)]
    [InlineData("a..", 1)]
    [InlineData("..a", 1)]
    [InlineData("ivan.petrov@example.com", 0)]
    [InlineData("ivan..petrov@example.com", 1)]
    public void AsmDots_ReturnsExpectedResult(string text, int expected)
    {
        int actual = HasConsecutiveDots(text, (nuint)text.Length);

        Assert.Equal(expected, actual);
    }

    [Theory]
    [InlineData("ivan.@example.com", false)]
    [InlineData("ivan@example.com", true)]
    public void Pz06_EmailBoundary(string email, bool expected)
    {
        var validator = new RegexAuthValidator();
        bool actual = validator.TryNormalizeEmail(email, out _, out _);
        Assert.True(actual == expected,
            $"Email: {email}; expected: {expected}; actual: {actual}");
    }

    private sealed class WindowsTheoryAttribute : TheoryAttribute
    {
        public WindowsTheoryAttribute()
        {
            if (!OperatingSystem.IsWindows())
                Skip = "Проверка Windows ASM выполняется только на Windows.";
        }
    }
    

    [Fact]
    public void Pz06_Measure_RegexAuthValidator()
    {
        var validator = new RegexAuthValidator();
        const string validEmail = "test@example.com";
        const string maxEmail = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa@example.com"; // 88a + @example.com = 100
        const string invalidEmail = "not-an-email";
        const string validPassword = "Password123";
        const string invalidPassword = "password123";

        void Measure(string name, Func<bool> action)
        {
            // прогрев
            for (int i = 0; i < 5; i++) action();

            var times = new double[10];
            long allocBefore = GC.GetAllocatedBytesForCurrentThread();

            for (int i = 0; i < 10; i++)
            {
                var sw = System.Diagnostics.Stopwatch.StartNew();
                action();
                sw.Stop();
                times[i] = sw.Elapsed.TotalMicroseconds;
            }

            long allocAfter = GC.GetAllocatedBytesForCurrentThread();
            var sorted = times.OrderBy(x => x).ToArray();
            double median = (sorted[4] + sorted[5]) / 2.0;
            double min = sorted[0];
            double max = sorted[9];
            double allocPerCall = (allocAfter - allocBefore) / 10.0;

            Console.WriteLine(
                $"PZ06|{name}|median_us={median:F2}|min_us={min:F2}|max_us={max:F2}|alloc_bytes_per_call={allocPerCall:F0}");
        }

        Measure("Email_Valid", () => validator.TryNormalizeEmail(validEmail, out _, out _));
        Measure("Email_MaxLength", () => validator.TryNormalizeEmail(maxEmail, out _, out _));
        Measure("Email_Invalid", () => validator.TryNormalizeEmail(invalidEmail, out _, out _));
        Measure("Password_Valid", () => validator.IsPasswordValid(validPassword, out _));
        Measure("Password_Invalid", () => validator.IsPasswordValid(invalidPassword, out _));
    }

    [Fact]
    public void Pz06_Stress_RegexAuthValidator()
    {
        var validator = new RegexAuthValidator();
        const string validEmail = "test@example.com";

        // рабочая граница и ступени
        int[] steps = { 100, 500, 1000, 5000 };

        // прогрев
        for (int i = 0; i < 5; i++) validator.TryNormalizeEmail(validEmail, out _, out _);

        foreach (int n in steps)
        {
            long allocBefore = GC.GetAllocatedBytesForCurrentThread();
            var sw = System.Diagnostics.Stopwatch.StartNew();

            int completed = 0;
            for (int i = 0; i < n; i++)
            {
                if (validator.TryNormalizeEmail(validEmail, out _, out _)) completed++;
            }

            sw.Stop();
            long allocAfter = GC.GetAllocatedBytesForCurrentThread();

            double totalMs = sw.Elapsed.TotalMilliseconds;
            double avgUs = sw.Elapsed.TotalMicroseconds / n;
            double allocPerCall = (allocAfter - allocBefore) / (double)n;

            Console.WriteLine(
                $"PZ06_STRESS|step={n}|completed={completed}|total_ms={totalMs:F2}|avg_us={avgUs:F2}|alloc_bytes_per_call={allocPerCall:F0}|state=stateless_ok");
        }

        // контрольный запуск после снятия нагрузки
        {
            var sw = System.Diagnostics.Stopwatch.StartNew();
            bool ok = validator.TryNormalizeEmail(validEmail, out _, out _);
            sw.Stop();
            Console.WriteLine(
                $"PZ06_STRESS|return_to_base|completed={(ok ? 1 : 0)}|single_us={sw.Elapsed.TotalMicroseconds:F2}|state=stateless_ok");
        }
    }

    [Fact]
    public void Pz06_QualityGateV2()
    {
        // Базовая серия (шаг 2, одиночный замер Email_Valid)
        const double baseMedianUs = 6.75;
        const double baseAllocBytes = 440;

        // Проверяемая серия (шаг 3, стресс, ступень 1000)
        const double checkAvgUs = 9.34;
        const double checkAllocBytes = 400;

        const double thresholdPercent = 20.0;

        double growthPercent = (checkAvgUs - baseMedianUs) / baseMedianUs * 100.0;
        bool regression = growthPercent > thresholdPercent;

        Console.WriteLine(
            $"QG_V2|base_us={baseMedianUs:F2}|check_us={checkAvgUs:F2}|growth_percent={growthPercent:F2}|threshold_percent={thresholdPercent:F0}|regression={(regression ? "YES_BLOCK" : "NO_ACCEPT")}|alloc_base={baseAllocBytes:F0}|alloc_check={checkAllocBytes:F0}");
    }

}