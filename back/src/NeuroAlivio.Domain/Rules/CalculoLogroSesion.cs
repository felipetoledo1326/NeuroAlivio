using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

public static class CalculoLogroSesion
{
    /// <summary>Completo=1, Parcial=0,5, NoRealizado=0. Devuelve fracción 0..1 (0 si no hay ejercicios).</summary>
    public static decimal Calcular(IEnumerable<EstadoLogro> logros)
    {
        var lista = logros.ToList();
        if (lista.Count == 0) return 0m;
        var puntos = lista.Sum(l => l switch
        {
            EstadoLogro.Completo => 1m,
            EstadoLogro.Parcial => 0.5m,
            _ => 0m
        });
        return puntos / lista.Count;
    }
}
