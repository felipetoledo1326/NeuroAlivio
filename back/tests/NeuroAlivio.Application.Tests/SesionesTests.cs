using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Sesiones;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Tests;

public class SesionesTests
{
    private static SesionAppService Servicio(Mundo m) => new(m.SesionRepo, m.PacienteRepo, m.PlanRepo, m.CatalogoRepo, m.UmbralRepo,
        m.Usuario, m.Reloj, m.Uow, new RegistrarSesionValidator());

    private static RegistrarSesionDto Dto(Paciente p, Guid? id = null, string estado = "Completada", string[]? banderas = null,
        int pas = 120, bool? avanza = null, int semana = 4) => new(
        id ?? Guid.NewGuid(), p.Id, p.Planes.First().Id, semana, 1, DateTimeOffset.UtcNow, "Mantener",
        new SignosVitalesDto(pas, 80, 70, 96, 2), null, 2, null, banderas?.ToList() ?? [], estado, null, null,
        [new EjercicioSesionDto(Guid.NewGuid(), "3x10", "Completo"), new EjercicioSesionDto(Guid.NewGuid(), "3x10", "NoRealizado")], avanza);

    [Fact]
    public async Task Registra_calcula_logro_y_es_idempotente()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); var id = Guid.NewGuid();
        var s = Servicio(m);
        var r1 = await s.RegistrarAsync(Dto(p, id));
        var r2 = await s.RegistrarAsync(Dto(p, id)); // reenvío desde la cola offline
        Assert.Equal(0.5m, r1.PorcentajeLogrado);
        Assert.Single(m.Sesiones);
        Assert.Equal(r1.Id, r2.Id);
    }

    [Fact]
    public async Task Cualquier_bandera_roja_suspende_la_sesion()
    {
        var m = new Mundo(); var p = m.NuevoPaciente();
        var r = await Servicio(m).RegistrarAsync(Dto(p, banderas: ["Mareo"]));
        Assert.Equal("Suspendida", r.Estado);
        Assert.Contains(BanderaRoja.Mareo, m.Sesiones[0].BanderasRojas);
    }

    [Fact]
    public async Task PA_sobre_el_umbral_agrega_bandera_y_suspende()
    {
        var m = new Mundo(); var p = m.NuevoPaciente();
        var r = await Servicio(m).RegistrarAsync(Dto(p, pas: 185));
        Assert.Equal("Suspendida", r.Estado);
        Assert.Contains(BanderaRoja.PresionAlta, m.Sesiones[0].BanderasRojas);
    }

    [Theory]
    [InlineData(180, "Completada")]  // el umbral es estricto: 180 no suspende
    [InlineData(181, "Suspendida")]
    public async Task Umbral_de_PA_es_estricto(int pas, string esperado)
    {
        var m = new Mundo(); var p = m.NuevoPaciente();
        var r = await Servicio(m).RegistrarAsync(Dto(p, pas: pas));
        Assert.Equal(esperado, r.Estado);
    }

    [Fact]
    public async Task Avanza_de_semana_solo_si_la_sesion_se_completa()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(semana: 4);
        var s = Servicio(m);
        await s.RegistrarAsync(Dto(p, banderas: ["Disnea"], avanza: true));
        Assert.Equal(4, p.Planes.First().SemanaActual);
        var r = await s.RegistrarAsync(Dto(p, avanza: true));
        Assert.Equal(5, r.SemanaActualDelPlan);
        Assert.Equal(5, p.Planes.First().SemanaActual);
    }

    [Fact]
    public async Task No_avanza_mas_alla_del_fin_del_ciclo()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(semana: 12);
        var r = await Servicio(m).RegistrarAsync(Dto(p, avanza: true, semana: 12));
        Assert.Equal(12, r.SemanaActualDelPlan);
    }

    [Fact]
    public async Task Rechaza_plan_de_otro_paciente_y_valores_fuera_de_rango()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); var otro = m.NuevoPaciente("Otro", "11111111-1");
        var s = Servicio(m);
        await Assert.ThrowsAsync<ValidacionException>(() => s.RegistrarAsync(Dto(p) with { PlanId = otro.Planes.First().Id }));
        await Assert.ThrowsAsync<ValidacionException>(() => s.RegistrarAsync(Dto(p) with { EvaBasal = 11 }));
    }

    [Fact]
    public async Task Kinesiologo_no_registra_sesiones_de_pacientes_ajenos()
    {
        var m = new Mundo(); m.Usuario.EsAdministrador = false; m.Usuario.Id = "kine-1";
        var p = m.NuevoPaciente(kine: "kine-2");
        await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).RegistrarAsync(Dto(p)));
    }

    private static void Catalogo(Mundo m)
    {
        CatalogoEjercicio E(BloqueEjercicio b, string n) => new() { Nombre = n, Bloque = b, ProgramasAplica = [ProgramaVivifrail.B], DosisMantener = "2 × 10–12", DosisAvanzar = "2 × 12–15" };
        m.Catalogo.AddRange([E(BloqueEjercicio.Isometrico, "Iso"), E(BloqueEjercicio.Fuerza, "Fuerza 1"), E(BloqueEjercicio.Fuerza, "Fuerza 2"), E(BloqueEjercicio.Equilibrio, "Equilibrio")]);
    }

    [Fact]
    public async Task Preparar_sugiere_mantener_con_72_por_ciento_y_muestra_semana_anterior()
    {
        var m = new Mundo(); Catalogo(m);
        var p = m.NuevoPaciente(semana: 4);
        m.NuevaSesion(p, 3, 5, [EstadoLogro.Completo, EstadoLogro.Completo, EstadoLogro.Parcial, EstadoLogro.Parcial, EstadoLogro.NoRealizado], eva: 4); // 3/5 = 60%
        var r = (await Servicio(m).PrepararAsync(p.Id))!;
        Assert.Equal("Mantener", r.DosificacionSugerida);
        Assert.Equal(3, r.SemanaAnterior!.Semana);
        Assert.Equal(2, r.NumeroSesion);
        Assert.Equal(4, r.Semana);
    }

    [Fact]
    public async Task Preparar_sugiere_avanzar_si_logro_alcanza_la_meta()
    {
        var m = new Mundo(); Catalogo(m);
        var p = m.NuevoPaciente(semana: 4);
        m.NuevaSesion(p, 3, 5, [EstadoLogro.Completo, EstadoLogro.Completo, EstadoLogro.Completo, EstadoLogro.Completo, EstadoLogro.Parcial]); // 90%
        Assert.Equal("Avanzar", (await Servicio(m).PrepararAsync(p.Id))!.DosificacionSugerida);
    }

    [Fact]
    public async Task Preparar_incluye_isometricos_solo_si_el_plan_los_pide()
    {
        var m = new Mundo(); Catalogo(m);
        var p = m.NuevoPaciente();
        Assert.DoesNotContain((await Servicio(m).PrepararAsync(p.Id))!.Bloques, b => b.Bloque == "Isometrico");
        p.Planes.First().BloqueIsometricosTendinopatia = true;
        var r = (await Servicio(m).PrepararAsync(p.Id))!;
        Assert.Equal("Isometrico", r.Bloques[0].Bloque);
        Assert.Equal(2, r.Bloques.First(b => b.Bloque == "Fuerza").Ejercicios.Count);
    }

    [Fact]
    public async Task Preparar_devuelve_null_sin_plan()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(programa: null);
        Assert.Null(await Servicio(m).PrepararAsync(p.Id));
    }
}
