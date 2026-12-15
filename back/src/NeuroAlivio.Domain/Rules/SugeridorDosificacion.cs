using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

public static class SugeridorDosificacion
{
    public const decimal MetaAdherenciaPorDefecto = 0.8m;

    /// <summary>Avanzar si la semana anterior alcanzó la meta de adherencia; si no (o sin datos), Mantener.</summary>
    public static Dosificacion Sugerir(decimal? logroSemanaAnterior, decimal meta = MetaAdherenciaPorDefecto) =>
        logroSemanaAnterior.HasValue && logroSemanaAnterior.Value >= meta ? Dosificacion.Avanzar : Dosificacion.Mantener;
}
