using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class ClasificadorVivifrailTests
{
    private static readonly CriteriosRiesgoCaidas SinRiesgo = new(0, null, null, false);

    [Theory]
    [InlineData(0, ProgramaVivifrail.A)]
    [InlineData(3, ProgramaVivifrail.A)]
    [InlineData(4, ProgramaVivifrail.B)]
    [InlineData(6, ProgramaVivifrail.B)]
    [InlineData(10, ProgramaVivifrail.D)]
    [InlineData(12, ProgramaVivifrail.D)]
    public void Clasifica_por_rango_SPPB(int sppb, ProgramaVivifrail esperado)
    {
        var r = ClasificadorVivifrail.Clasificar(sppb, 0, SinRiesgo);
        Assert.Equal(esperado, r.Programa);
        Assert.False(r.ComponenteE);
    }

    [Theory]
    [InlineData(7, 10, ProgramaVivifrail.C1)]
    [InlineData(9, 29, ProgramaVivifrail.C1)]
    [InlineData(7, 30, ProgramaVivifrail.C2)]
    [InlineData(9, 45, ProgramaVivifrail.C2)]
    public void SPPB_7_a_9_distingue_C1_y_C2_segun_minutos_de_caminata(int sppb, int minutos, ProgramaVivifrail esperado)
        => Assert.Equal(esperado, ClasificadorVivifrail.Clasificar(sppb, minutos, SinRiesgo).Programa);

    [Theory]
    [InlineData(2, null, null, false, true)]      // 2+ caídas
    [InlineData(1, null, null, false, false)]
    [InlineData(0, 20.5, null, false, true)]      // TUG > 20
    [InlineData(0, 20.0, null, false, false)]     // TUG = 20 no cumple
    [InlineData(0, null, 0.79, false, true)]      // VM < 0,8
    [InlineData(0, null, 0.8, false, false)]
    [InlineData(0, null, null, true, true)]       // demencia
    public void Agrega_componente_E_si_cumple_algun_criterio(int caidas, double? tug, double? vm, bool demencia, bool esperadoE)
    {
        var riesgo = new CriteriosRiesgoCaidas(caidas, (decimal?)tug, (decimal?)vm, demencia);
        Assert.Equal(esperadoE, ClasificadorVivifrail.Clasificar(8, 0, riesgo).ComponenteE);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(13)]
    public void Rechaza_SPPB_fuera_de_rango(int sppb)
        => Assert.Throws<ReglaDeDominioException>(() => ClasificadorVivifrail.Clasificar(sppb, 0, SinRiesgo));
}
