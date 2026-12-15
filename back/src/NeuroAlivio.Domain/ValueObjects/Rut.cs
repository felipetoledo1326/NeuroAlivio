using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.ValueObjects;

/// <summary>RUT chileno con validación de dígito verificador (módulo 11).</summary>
public sealed record Rut
{
    public int Numero { get; }
    public char Dv { get; }

    private Rut(int numero, char dv) { Numero = numero; Dv = dv; }

    public static char CalcularDv(int numero)
    {
        int suma = 0, mult = 2;
        for (var n = numero; n > 0; n /= 10)
        {
            suma += (n % 10) * mult;
            mult = mult == 7 ? 2 : mult + 1;
        }
        var r = 11 - suma % 11;
        return r == 11 ? '0' : r == 10 ? 'K' : (char)('0' + r);
    }

    public static bool TryParse(string? texto, out Rut? rut)
    {
        rut = null;
        if (string.IsNullOrWhiteSpace(texto)) return false;
        var limpio = texto.Replace(".", "").Replace("-", "").Replace(" ", "").ToUpperInvariant();
        if (limpio.Length < 2) return false;
        var cuerpo = limpio[..^1];
        var dv = limpio[^1];
        if (!int.TryParse(cuerpo, out var numero) || numero <= 0) return false;
        if (cuerpo.Length > 8 || !cuerpo.All(char.IsDigit)) return false;
        if (CalcularDv(numero) != dv) return false;
        rut = new Rut(numero, dv);
        return true;
    }

    public static Rut Crear(string texto) =>
        TryParse(texto, out var rut) ? rut! : throw new ReglaDeDominioException($"RUT inválido: '{texto}'.");

    /// <summary>Formato de almacenamiento: 12345678-5.</summary>
    public string Normalizado => $"{Numero}-{Dv}";

    public override string ToString() => $"{Numero:N0}".Replace(',', '.') + $"-{Dv}";
}
