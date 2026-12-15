namespace NeuroAlivio.Domain.Common;

/// <summary>Zona horaria de la consulta: America/Santiago.</summary>
public static class ZonaHoraria
{
    public const string IdIana = "America/Santiago";
    public static readonly TimeZoneInfo Santiago = TimeZoneInfo.FindSystemTimeZoneById(IdIana);

    public static DateTimeOffset ALocal(DateTimeOffset valor) => TimeZoneInfo.ConvertTime(valor, Santiago);

    /// <summary>Medianoche local (America/Santiago) del día indicado.</summary>
    public static DateTimeOffset InicioDelDia(DateOnly dia)
    {
        var local = dia.ToDateTime(TimeOnly.MinValue);
        return new DateTimeOffset(local, Santiago.GetUtcOffset(local));
    }
}

public interface IReloj
{
    DateTimeOffset Ahora { get; }
}

public sealed class RelojSistema : IReloj
{
    public DateTimeOffset Ahora => ZonaHoraria.ALocal(DateTimeOffset.UtcNow);
}
