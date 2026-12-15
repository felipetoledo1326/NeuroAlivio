using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

/// <summary>Decide si toca respaldar según la frecuencia de Configuración (Diario: un respaldo por día de Santiago; Semanal: cada 7 días).</summary>
public static class PlanificadorRespaldo
{
    public static bool DebeRespaldar(FrecuenciaRespaldo frecuencia, DateTimeOffset? ultimo, DateTimeOffset ahora)
    {
        if (ultimo is null) return true;
        return frecuencia switch
        {
            FrecuenciaRespaldo.Diario => DateOnly.FromDateTime(ZonaHoraria.ALocal(ultimo.Value).DateTime) < DateOnly.FromDateTime(ZonaHoraria.ALocal(ahora).DateTime),
            FrecuenciaRespaldo.Semanal => ahora - ultimo.Value >= TimeSpan.FromDays(7),
            _ => false,
        };
    }
}
