using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class PlanificadorRespaldoTests
{
    private static DateTimeOffset Cl(int d, int h, int mi = 0) => new(2026, 3, d, h, mi, 0, TimeSpan.FromHours(-3));

    [Theory]
    [InlineData(FrecuenciaRespaldo.Diario)]
    [InlineData(FrecuenciaRespaldo.Semanal)]
    public void Sin_respaldos_previos_siempre_toca(FrecuenciaRespaldo f) => Assert.True(PlanificadorRespaldo.DebeRespaldar(f, null, Cl(2, 10)));

    [Fact]
    public void Diario_no_repite_el_mismo_dia_de_Santiago()
        => Assert.False(PlanificadorRespaldo.DebeRespaldar(FrecuenciaRespaldo.Diario, Cl(2, 1), Cl(2, 23, 30)));

    [Fact]
    public void Diario_toca_al_cambiar_de_dia_aunque_hayan_pasado_pocas_horas()
        => Assert.True(PlanificadorRespaldo.DebeRespaldar(FrecuenciaRespaldo.Diario, Cl(2, 23, 50), Cl(3, 0, 10)));

    [Fact]
    public void Dia_se_mide_en_hora_de_Santiago_no_UTC()
        // 22:00 y 23:30 de Santiago (-3) son ya el día siguiente en UTC; siguen siendo el mismo día local.
        => Assert.False(PlanificadorRespaldo.DebeRespaldar(FrecuenciaRespaldo.Diario, Cl(2, 22), Cl(2, 23, 30)));

    [Fact]
    public void Semanal_espera_siete_dias()
    {
        Assert.False(PlanificadorRespaldo.DebeRespaldar(FrecuenciaRespaldo.Semanal, Cl(2, 10), Cl(8, 23)));
        Assert.True(PlanificadorRespaldo.DebeRespaldar(FrecuenciaRespaldo.Semanal, Cl(2, 10), Cl(9, 10)));
    }
}
