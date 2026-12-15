using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

public static class CalculoAdherencia
{
    /// <summary>Logro promedio (0..1) por semana, solo con sesiones Completadas, ordenado por semana.</summary>
    public static IReadOnlyList<(int Semana, decimal Logro)> PorSemana(IEnumerable<Sesion> sesiones) =>
        sesiones.Where(s => s.Estado == EstadoSesion.Completada && s.Registros.Count > 0)
            .GroupBy(s => s.Semana)
            .OrderBy(g => g.Key)
            .Select(g => (g.Key, g.Average(s => s.PorcentajeLogrado)))
            .ToList();

    public static decimal? Promedio(IEnumerable<Sesion> sesiones)
    {
        var semanas = PorSemana(sesiones);
        return semanas.Count == 0 ? null : semanas.Average(s => s.Logro);
    }

    /// <summary>Logro promedio (0..1) por bloque de ejercicio, sobre todos los registros de sesiones completadas.</summary>
    public static IReadOnlyDictionary<BloqueEjercicio, decimal> PorBloque(IEnumerable<Sesion> sesiones) =>
        sesiones.Where(s => s.Estado == EstadoSesion.Completada)
            .SelectMany(s => s.Registros).Where(r => r.Ejercicio is not null)
            .GroupBy(r => r.Ejercicio!.Bloque)
            .ToDictionary(g => g.Key, g => CalculoLogroSesion.Calcular(g.Select(r => r.Logrado)));
}
