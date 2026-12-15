using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class CalculoLogroSesionTests
{
    [Fact]
    public void Sin_ejercicios_es_cero() => Assert.Equal(0m, CalculoLogroSesion.Calcular([]));

    [Fact]
    public void Todos_completos_es_uno()
        => Assert.Equal(1m, CalculoLogroSesion.Calcular([EstadoLogro.Completo, EstadoLogro.Completo]));

    [Fact]
    public void Parcial_vale_la_mitad()
        => Assert.Equal(0.5m, CalculoLogroSesion.Calcular([EstadoLogro.Parcial, EstadoLogro.Parcial]));

    [Fact]
    public void Mezcla_completo_parcial_no_realizado()
        // (1 + 0,5 + 0 + 1) / 4 = 0,625
        => Assert.Equal(0.625m, CalculoLogroSesion.Calcular(
            [EstadoLogro.Completo, EstadoLogro.Parcial, EstadoLogro.NoRealizado, EstadoLogro.Completo]));

    [Fact]
    public void Ninguno_realizado_es_cero()
        => Assert.Equal(0m, CalculoLogroSesion.Calcular([EstadoLogro.NoRealizado, EstadoLogro.NoRealizado]));
}
