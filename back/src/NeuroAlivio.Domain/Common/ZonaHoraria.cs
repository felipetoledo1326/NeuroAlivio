namespace NeuroAlivio.Domain.Common;

/// <summary>Zona horaria de la consulta: America/Santiago.</summary>
public static class ZonaHoraria
{
    public const string IdIana = "America/Santiago";
    public static readonly TimeZoneInfo Santiago = TimeZoneInfo.FindSystemTimeZoneById(IdIana);

    public static DateTimeOffset ALocal(DateTimeOffset valor) => TimeZoneInfo.ConvertTime(valor, Santiago);
}

public interface IReloj
{
    DateTimeOffset Ahora { get; }
}

public sealed class RelojSistema : IReloj
{
    public DateTimeOffset Ahora => ZonaHoraria.ALocal(DateTimeOffset.UtcNow);
}
