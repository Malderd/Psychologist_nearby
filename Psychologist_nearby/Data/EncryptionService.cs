using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;

namespace Psychologist_nearby.Services;

public sealed class EncryptionService
{
    private const int NonceSize = 12;
    private const int TagSize = 16;
    private const string Prefix = "v1:";

    private readonly byte[] _key;

    public EncryptionService(IConfiguration configuration)
    {
        var key = configuration["B10:TestKeyV1"]
            ?? throw new InvalidOperationException(
                "Ключ шифрования не настроен.");

        _key = Convert.FromBase64String(key);

        if (_key.Length != 32)
        {
            throw new InvalidOperationException(
                "Ключ должен состоять из 32 байт.");
        }
    }

    public string Encrypt(string value, string purpose)
    {
        var plaintext = Encoding.UTF8.GetBytes(value);
        var nonce = RandomNumberGenerator.GetBytes(NonceSize);
        var tag = new byte[TagSize];
        var ciphertext = new byte[plaintext.Length];

        try
        {
            using var aes = new AesGcm(_key, TagSize);

            aes.Encrypt(nonce, plaintext, ciphertext, tag,
                Encoding.UTF8.GetBytes(purpose));

            var result = new byte[
                NonceSize + TagSize + ciphertext.Length];

            nonce.CopyTo(result, 0);
            tag.CopyTo(result, NonceSize);
            ciphertext.CopyTo(result, NonceSize + TagSize);

            return Prefix + Convert.ToBase64String(result);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(plaintext);
        }
    }

    public string Decrypt(string value, string purpose)
    {
        if (!value.StartsWith(Prefix, StringComparison.Ordinal))
        {
            throw new CryptographicException(
                "Неизвестный формат зашифрованных данных.");
        }

        var data = Convert.FromBase64String(value[Prefix.Length..]);

        if (data.Length < NonceSize + TagSize)
        {
            throw new CryptographicException(
                "Некорректные зашифрованные данные.");
        }

        var nonce = data.AsSpan(0, NonceSize);
        var tag = data.AsSpan(NonceSize, TagSize);
        var ciphertext = data.AsSpan(NonceSize + TagSize);
        var plaintext = new byte[ciphertext.Length];

        try
        {
            using var aes = new AesGcm(_key, TagSize);

            aes.Decrypt(nonce, ciphertext, tag, plaintext,
                Encoding.UTF8.GetBytes(purpose));

            return Encoding.UTF8.GetString(plaintext);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(plaintext);
        }
    }
}