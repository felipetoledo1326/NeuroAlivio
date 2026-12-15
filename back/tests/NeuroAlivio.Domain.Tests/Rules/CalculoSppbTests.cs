using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class CalculoSppbTests
{
    [Theory]
    [InlineData(0, 0, 0, 0, 0, 0)]
    [InlineData(1, 1, 2, 4, 4, 12)]
    [InlineData(1, 0, 0, 2, 1, 4)]
    [InlineData(1, 1, 1, 3, 3, 9)]
    public void Suma_los_cinco_componentes(int pj, int st, int td, int m, int s, int esperado)
        => Assert.Equal(esperado, CalculoSppb.Calcular(pj, st, td, m, s));

    [Theory]
    [InlineData(2, 0, 0, 0, 0)]
    [InlineData(0, 2, 0, 0, 0)]
    [InlineData(0, 0, 3, 0, 0)]
    [InlineData(0, 0, 0, 5, 0)]
    [InlineData(0, 0, 0, 0, 5)]
    [InlineData(-1, 0, 0, 0, 0)]
    public void Rechaza_componentes_fuera_de_rango(int pj, int st, int td, int m, int s)
        => Assert.Throws<ReglaDeDominioException>(() => CalculoSppb.Calcular(pj, st, td, m, s));
}
