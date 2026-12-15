using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class ReglasNuevasTests
{
    [Theory]
    [InlineData(0.72, Dosificacion.Mantener)]
    [InlineData(0.79, Dosificacion.Mantener)]
    [InlineData(0.80, Dosificacion.Avanzar)]
    [InlineData(0.96, Dosificacion.Avanzar)]
    public void Sugiere_segun_la_meta_de_adherencia(double logro, Dosificacion esperada)
        => Assert.Equal(esperada, SugeridorDosificacion.Sugerir((decimal)logro));

    [Fact]
    public void Sin_datos_de_la_semana_anterior_mantiene() => Assert.Equal(Dosificacion.Mantener, SugeridorDosificacion.Sugerir(null));

    [Theory]
    [InlineData("MenosDe10", 0)] [InlineData("De10a30", 10)] [InlineData("De30a45", 30)] [InlineData("MasDe45", 45)]
    public void Tramo_de_caminata_a_minutos_y_de_vuelta(string tramo, int minutos)
    {
        Assert.Equal(minutos, TramoCaminata.MinutosDesdeTramo(tramo));
        Assert.Equal(tramo, TramoCaminata.TramoDesdeMinutos(minutos));
    }

    [Fact]
    public void Tramo_invalido_lanza() => Assert.Throws<ReglaDeDominioException>(() => TramoCaminata.MinutosDesdeTramo("x"));

    [Fact]
    public void El_tramo_30_a_45_clasifica_como_C2()
        => Assert.Equal(ProgramaVivifrail.C2, ClasificadorVivifrail.Clasificar(8, TramoCaminata.MinutosDesdeTramo("De30a45"), new(0, null, null, false)).Programa);

    [Fact]
    public void Avanzar_semana_no_pasa_del_fin_del_ciclo()
    {
        var plan = new PlanTratamiento { SemanaActual = 11, DuracionCicloSemanas = 12 };
        plan.AvanzarSemana(); plan.AvanzarSemana();
        Assert.Equal(12, plan.SemanaActual);
    }

    private static Sesion S(int semana, EstadoSesion estado, params EstadoLogro[] logros)
    {
        var s = new Sesion { Semana = semana, Estado = estado };
        foreach (var l in logros) s.Registros.Add(new RegistroEjercicio { Logrado = l, Ejercicio = new CatalogoEjercicio { Bloque = BloqueEjercicio.Fuerza } });
        return s;
    }

    [Fact]
    public void Adherencia_promedia_por_semana_y_solo_cuenta_sesiones_completadas()
    {
        var sesiones = new[]
        {
            S(1, EstadoSesion.Completada, EstadoLogro.Completo, EstadoLogro.Completo),
            S(1, EstadoSesion.Completada, EstadoLogro.Completo, EstadoLogro.NoRealizado),   // 100% y 50% → 75%
            S(2, EstadoSesion.Suspendida, EstadoLogro.NoRealizado),                           // se ignora
            S(2, EstadoSesion.Completada, EstadoLogro.Parcial, EstadoLogro.Parcial),         // 50%
        };
        var semanas = CalculoAdherencia.PorSemana(sesiones);
        Assert.Equal([(1, 0.75m), (2, 0.5m)], semanas);
        Assert.Equal(0.625m, CalculoAdherencia.Promedio(sesiones));
        Assert.Null(CalculoAdherencia.Promedio([]));
        Assert.Equal(0.667m, Math.Round(CalculoAdherencia.PorBloque(sesiones)[BloqueEjercicio.Fuerza], 3)); // 4 de 6 ejercicios
    }
}
