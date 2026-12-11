using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using System.Security.Cryptography;
using System.Globalization;

namespace Psychologist_nearby.Data;

public static class AuthValidator
{
    public const int MinPasswordLength = 8;
    public const int MaxPasswordLength = 40;
    public const int MaxEmailLength = 100;
    public const int PhoneLength = 12;
    public const int MaxNameLength = 150;
    public const int ConfirmationCodeMin = 100000;
    public const int ConfirmationCodeMax = 999999;

    [System.Diagnostics.CodeAnalysis.SuppressMessage(
    "Globalization",
    "CA1308:Normalize strings to uppercase",
    Justification = "Нижний регистр используется для сохранения единого формата электронной почты.")]
    // П1: Email — trim + lowercase + валидный формат + ≤ 100 символов
    public static bool TryNormalizeEmail(string? raw, out string normalized, out string? error)
    {
        error = null;
        normalized = string.Empty;

        if (string.IsNullOrWhiteSpace(raw))
        {
            error = "Введите e-mail";
            return false;
        }

        normalized = raw.Trim().ToLowerInvariant();

        if (!new EmailAddressAttribute().IsValid(normalized))
        {
            error = "Введите корректный адрес электронной почты";
            return false;
        }

        if (normalized.Length > MaxEmailLength)
        {
            error = "Почта не должна содержать больше 100 символов";
            return false;
        }

        return true;
    }

    // П2: Пароль — 8–40 символов, заглавная буква и цифра
    public static bool IsPasswordValid(string? password, out string? error)
    {
        error = null;

        // Проверка наличия пароля
        if (string.IsNullOrEmpty(password))
        {
            error = "Введите пароль";
            return false;
        }

        // Проверка длины пароля
        if (password.Length < MinPasswordLength ||
            password.Length > MaxPasswordLength)
        {
            error = "Пароль должен содержать от 8 до 40 символов";
            return false;
        }

        // Проверка наличия заглавной буквы
        if (!password.Any(char.IsUpper))
        {
            error = "Пароль должен содержать хотя бы одну заглавную букву";
            return false;
        }

        // Проверка наличия цифры
        if (!password.Any(char.IsDigit))
        {
            error = "Пароль должен содержать хотя бы одну цифру";
            return false;
        }

        return true;
    }

    // П3: Пароли совпадают
    public static bool PasswordsMatch(string? a, string? b) => a == b;

    // П4: Телефон — ровно 10 цифр или пусто
    public static bool IsPhoneValid(string? phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) return true;
        phone = phone.Trim();

        return Regex.IsMatch(phone, @"^\+7\d{10}$");
    }

    // П5: Имя — только буквы (рус/англ) или пусто, ≤ 150
    public static bool IsNameValid(string? name)
    {
        if (string.IsNullOrEmpty(name)) return true;
        if (name.Length > MaxNameLength) return false;
        return Regex.IsMatch(name, @"^(?:[ \t]*[А-Яа-яЁёA-Za-z]+[ \t]*|[ \t]*)$");
    }

    // П6: Фамилия — буквы и дефис или пусто, ≤ 150
    public static bool IsSurnameValid(string? surname)
    {
        if (string.IsNullOrEmpty(surname)) return true;
        if (surname.Length > MaxNameLength) return false;
        return Regex.IsMatch(surname, @"^(?:[ \t]*[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*[ \t]*|[ \t]*)$");
    }

    // П7: Генерация 6-значного кода подтверждения
    // П7: Генерация 6-значного кода подтверждения
    public static string GenerateConfirmationCode()
    {
        int code = RandomNumberGenerator.GetInt32(
            ConfirmationCodeMin,
            ConfirmationCodeMax + 1);

        return code.ToString(CultureInfo.InvariantCulture);
    }

    // П8: Пустое → null, иначе trim
    public static string? EmptyToNull(string? value)
        => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}