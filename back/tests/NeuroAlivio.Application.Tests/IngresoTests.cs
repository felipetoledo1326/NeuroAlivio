using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Tests;

public class IngresoTests
{
    private static IngresoPacienteService Servicio(Mundo m) => new(m.PacienteRepo, m.ConfigRepo, m.Uow, new NuevoPacienteValidator(), new AutorizacionMedicaValidator(), m.Usuario, m.Reloj);

    private static NuevoPacienteDto Dto(
        string rut = "12345678-5", bool sincope = false, int pj = 1, int st = 1, int td = 1, int marcha = 2, int silla = 1,
        int caidas = 2, string camina = "MenosDe10", decimal? tug = 23.4m, bool consent = true, string bloque = "Isometricos", decimal seg6m = 9.67m) => new(
        "Rosa Pérez", rut, new DateOnly(1948, 5, 1), "Femenino", "+56911111111", "FONASA", null, null, null,
        new AntecedentesIngresoDto("Tendinopatía patelar · HTA", "Losartán", true, false, false, "Baston", caidas, camina),
        new EvaluacionMedicaIngresoDto(false, sincope, false, false, false, false, null),
        new EvaluacionFuncionalIngresoDto(pj, st, td, marcha, silla, seg6m, tug, 6, 6, "Tendón rotuliano derecho", false),
        new PlanIngresoDto(new DateOnly(2026, 12, 16), 2, bloque, null, ["Levantarse sin apoyo", "Dolor ≤ 3/10"]), consent);

    private static AutorizacionMedicaDto Autorizacion(string medico = "Dra. Soto", string bloque = "Ninguno") =>
        new(medico, "Sin contraindicaciones", new PlanIngresoDto(new DateOnly(2026, 12, 20), 2, bloque, null, ["Caminar sin apoyo"]));

    [Fact]
    public async Task Autorizacion_medica_saca_al_paciente_de_espera_y_crea_el_plan()
    {
        var m = new Mundo();
        var ingreso = await Servicio(m).RegistrarAsync(Dto(sincope: true));
        Assert.Equal("EnEspera", ingreso.Estado);
        Assert.Null(ingreso.PlanId);

        var r = await Servicio(m).AutorizarAsync(ingreso.PacienteId, Autorizacion());

        Assert.NotNull(r);
        Assert.Equal("EnTratamiento", r!.Estado);
        Assert.NotNull(r.PlanId);
        Assert.Equal("B", r.Programa);
        var p = Assert.Single(m.Pacientes);
        Assert.Single(p.Planes);
        Assert.Equal(2, p.EvaluacionesMedicas.Count);   // se conserva la evaluación con contraindicación como historial
        Assert.Contains("Dra. Soto", p.EvaluacionesMedicas.Last().Observaciones);
    }

    [Fact]
    public async Task Autorizar_a_un_paciente_que_no_esta_en_espera_falla()
    {
        var m = new Mundo();
        var ingreso = await Servicio(m).RegistrarAsync(Dto());   // EnTratamiento
        await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).AutorizarAsync(ingreso.PacienteId, Autorizacion()));
        Assert.Single(m.Pacientes[0].Planes);
    }

    [Fact]
    public async Task Autorizacion_exige_medico_y_respeta_la_configuracion()
    {
        var m = new Mundo();
        var ingreso = await Servicio(m).RegistrarAsync(Dto(sincope: true));
        await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).AutorizarAsync(ingreso.PacienteId, Autorizacion(medico: " ")));
        m.Config.ProgramasHabilitados.Remove(ProgramaVivifrail.B);
        await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).AutorizarAsync(ingreso.PacienteId, Autorizacion()));
        Assert.Equal(EstadoPaciente.EnEspera, m.Pacientes[0].Estado);   // un rechazo no cambia el estado
        Assert.Empty(m.Pacientes[0].Planes);
    }

    [Fact]
    public async Task Autorizar_paciente_inexistente_devuelve_null()
        => Assert.Null(await Servicio(new Mundo()).AutorizarAsync(Guid.NewGuid(), Autorizacion()));

    [Fact]
    public async Task Clasifica_B_mas_E_y_crea_el_plan_con_objetivos()
    {
        var m = new Mundo();
        var r = await Servicio(m).RegistrarAsync(Dto());     // SPPB 1+1+1+2+1 = 6 → B; 2 caídas y TUG>20 → E
        Assert.Equal(6, r.SppbTotal);
        Assert.Equal("B", r.Programa);
        Assert.True(r.ComponenteE);
        Assert.Equal("EnTratamiento", r.Estado);
        var p = Assert.Single(m.Pacientes);
        var plan = Assert.Single(p.Planes);
        Assert.True(plan.BloqueIsometricosTendinopatia);
        Assert.Equal(2, plan.Objetivos.Count);
        Assert.Equal(12, plan.DuracionCicloSemanas);
        Assert.Equal(m.Usuario.Id, p.KinesiologoId);
        Assert.NotNull(p.ConsentimientoEn);
    }

    [Fact]
    public async Task Programa_deshabilitado_en_configuracion_rechaza_el_ingreso()
    {
        var m = new Mundo(); m.Config.ProgramasHabilitados.Remove(ProgramaVivifrail.B);
        var ex = await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).RegistrarAsync(Dto()));   // clasifica B
        Assert.Contains("no está habilitado", ex.Errores["programa"].Single());
        Assert.Empty(m.Pacientes);
    }

    [Fact]
    public async Task Isometricos_deshabilitados_rechazan_ese_bloque_pero_no_Ninguno()
    {
        var m = new Mundo(); m.Config.IsometricosHabilitados = false;
        await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).RegistrarAsync(Dto(bloque: "Isometricos")));
        await Servicio(m).RegistrarAsync(Dto(bloque: "Ninguno"));
        Assert.Single(m.Pacientes);
    }

    [Fact]
    public async Task Componente_E_deshabilitado_no_se_agrega_al_plan()
    {
        var m = new Mundo(); m.Config.ComponenteEHabilitado = false;
        var r = await Servicio(m).RegistrarAsync(Dto());   // sin la config sería B + E
        Assert.False(r.ComponenteE);
        Assert.False(m.Pacientes[0].Planes.Single().ComponenteE);
    }

    [Fact]
    public async Task C2_si_camina_30_minutos_o_mas()
    {
        var m = new Mundo();
        var r = await Servicio(m).RegistrarAsync(Dto(pj: 1, st: 1, td: 2, marcha: 3, silla: 2, caidas: 0, camina: "De30a45", tug: 12m, seg6m: 5m)); // SPPB 9, VM 1,2
        Assert.Equal("C2", r.Programa);
        Assert.False(r.ComponenteE);
        Assert.Equal(30, m.Pacientes[0].Antecedente!.MinutosCaminaSinAyuda);
    }

    [Fact]
    public async Task Contraindicacion_deja_en_espera_y_no_crea_plan()
    {
        var m = new Mundo();
        var r = await Servicio(m).RegistrarAsync(Dto(sincope: true));
        Assert.Equal("EnEspera", r.Estado);
        Assert.Null(r.PlanId);
        Assert.NotNull(r.Motivo);
        Assert.Empty(m.Pacientes[0].Planes);
    }

    [Fact]
    public async Task Rechaza_rut_duplicado()
    {
        var m = new Mundo(); m.NuevoPaciente(rut: "12345678-5");
        var ex = await Assert.ThrowsAsync<ValidacionException>(() => Servicio(m).RegistrarAsync(Dto()));
        Assert.Contains("rut", ex.Errores.Keys);
    }

    [Theory]
    [InlineData("12345678-9", true, 1, 1, 1)]   // RUT con DV inválido
    [InlineData("12345678-5", false, 1, 1, 1)]  // sin consentimiento
    [InlineData("12345678-5", true, 0, 1, 0)]   // semi-tándem puntuado sin pies juntos
    [InlineData("12345678-5", true, 1, 0, 1)]   // tándem puntuado sin semi-tándem
    public async Task Rechaza_datos_invalidos(string rut, bool consent, int pj, int st, int td)
        => await Assert.ThrowsAsync<ValidacionException>(() => Servicio(new Mundo()).RegistrarAsync(Dto(rut: rut, consent: consent, pj: pj, st: st, td: td)));
}
