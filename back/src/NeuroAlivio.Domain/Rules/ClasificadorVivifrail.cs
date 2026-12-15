using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

public sealed record CriteriosRiesgoCaidas(int CaidasUltimoAnio, decimal? TugSegundos, decimal? VelocidadMarchaMs, bool Demencia)
{
    public const int UmbralCaidas = 2;
    public const decimal UmbralTugSegundos = 20m;
    public const decimal UmbralVelocidadMs = 0.8m;

    public bool HayRiesgo =>
        CaidasUltimoAnio >= UmbralCaidas
        || (TugSegundos.HasValue && TugSegundos.Value > UmbralTugSegundos)
        || (VelocidadMarchaMs.HasValue && VelocidadMarchaMs.Value < UmbralVelocidadMs)
        || Demencia;
}

public sealed record ResultadoVivifrail(ProgramaVivifrail Programa, bool ComponenteE);

public static class ClasificadorVivifrail
{
    /// <summary>Minutos de caminata sin ayuda a partir de los cuales corresponde C2 (30-45 min) en vez de C1 (10-30 min).</summary>
    public const int MinutosCaminataC2 = 30;

    public static ResultadoVivifrail Clasificar(int sppb, int minutosCaminaSinAyuda, CriteriosRiesgoCaidas riesgo)
    {
        if (sppb is < 0 or > CalculoSppb.MaxTotal)
            throw new ReglaDeDominioException("El SPPB debe estar entre 0 y 12.");

        var programa = sppb switch
        {
            <= 3 => ProgramaVivifrail.A,
            <= 6 => ProgramaVivifrail.B,
            <= 9 => minutosCaminaSinAyuda >= MinutosCaminataC2 ? ProgramaVivifrail.C2 : ProgramaVivifrail.C1,
            _ => ProgramaVivifrail.D
        };
        return new ResultadoVivifrail(programa, riesgo.HayRiesgo);
    }
}

/// <summary>Tramos de «tiempo que camina sin ayuda» del formulario de ingreso, con su límite inferior en minutos.</summary>
public static class TramoCaminata
{
    public static int MinutosDesdeTramo(string tramo) => tramo switch
    {
        "MenosDe10" => 0,
        "De10a30" => 10,
        "De30a45" => 30,
        "MasDe45" => 45,
        _ => throw new Common.ReglaDeDominioException($"Tramo de caminata inválido: '{tramo}'.")
    };

    public static string TramoDesdeMinutos(int minutos) => minutos switch { < 10 => "MenosDe10", < 30 => "De10a30", < 45 => "De30a45", _ => "MasDe45" };
}
