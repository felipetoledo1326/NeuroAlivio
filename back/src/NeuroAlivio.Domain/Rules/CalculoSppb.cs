using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.Rules;

public static class CalculoSppb
{
    public const int MaxEquilibrioPiesJuntos = 1;
    public const int MaxSemitandem = 1;
    public const int MaxTandem = 2;
    public const int MaxMarcha4m = 4;
    public const int MaxLevantarseSilla = 4;
    public const int MaxTotal = 12;

    /// <summary>Total SPPB (0-12) validando el rango de cada componente.</summary>
    public static int Calcular(int piesJuntos, int semitandem, int tandem, int marcha4m, int levantarseSilla)
    {
        Validar(piesJuntos, MaxEquilibrioPiesJuntos, nameof(piesJuntos));
        Validar(semitandem, MaxSemitandem, nameof(semitandem));
        Validar(tandem, MaxTandem, nameof(tandem));
        Validar(marcha4m, MaxMarcha4m, nameof(marcha4m));
        Validar(levantarseSilla, MaxLevantarseSilla, nameof(levantarseSilla));
        return piesJuntos + semitandem + tandem + marcha4m + levantarseSilla;
    }

    private static void Validar(int valor, int max, string nombre)
    {
        if (valor < 0 || valor > max)
            throw new ReglaDeDominioException($"{nombre} debe estar entre 0 y {max}.");
    }
}
