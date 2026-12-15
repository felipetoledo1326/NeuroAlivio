using NeuroAlivio.Application.Panel;
using NeuroAlivio.Application.Reportes;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Tests;

public class PanelReportesTests
{
    private static EstadoLogro[] Logros(int completos, int total) =>
        Enumerable.Range(0, total).Select(i => i < completos ? EstadoLogro.Completo : EstadoLogro.NoRealizado).ToArray();

    private static EvaluacionFuncional Eval(Paciente p, TipoEvaluacion tipo, int sppb, decimal tug, decimal vm6, int dia) => new()
    {
        PacienteId = p.Id, Tipo = tipo, Fecha = new DateOnly(2026, 11, dia),
        EquilibrioPiesJuntos = 1, EquilibrioSemitandem = 1, EquilibrioTandem = Math.Min(2, sppb - 2), Marcha4m = 0, LevantarseSilla = Math.Max(0, sppb - 4),
        TugSegundos = tug, MarchaSegundos6m = vm6
    };

    private static Paciente ConEvaluaciones(Mundo m, string nombre = "Rosa Pérez")
    {
        var p = m.NuevoPaciente(nombre);
        p.EvaluacionesFuncionales.Add(Eval(p, TipoEvaluacion.Ingreso, 5, 23.4m, 9.67m, 17));   // VM 0,62
        p.EvaluacionesFuncionales.Add(Eval(p, TipoEvaluacion.Intermedia, 6, 19.6m, 7.69m, 30)); // VM 0,78
        return p;
    }

    [Fact]
    public async Task Cohorte_marca_Vigilar_por_velocidad_de_marcha_bajo_el_umbral()
    {
        var m = new Mundo(); var p = ConEvaluaciones(m);
        m.NuevaSesion(p, 3, 5, Logros(9, 10));
        var fila = Assert.Single(await new ReporteService(m.PacienteRepo, m.UmbralRepo, m.Usuario, m.Reloj).CohorteAsync());
        Assert.Equal("Vigilar", fila.Estado);            // VM 0,78 < 0,8
        Assert.Equal(5, fila.SppbInicial); Assert.Equal(6, fila.SppbActual);
        Assert.Equal(23.4m, fila.TugInicial); Assert.Equal(19.6m, fila.TugActual);
        Assert.Equal(8, fila.SesionesProgramadas);       // semana 4 × 2 por semana
        Assert.Equal(1, fila.SesionesRealizadas);
    }

    [Fact]
    public async Task Reporte_de_paciente_devuelve_series_y_filtra_por_periodo()
    {
        var m = new Mundo(); var p = ConEvaluaciones(m);
        m.NuevaSesion(p, 1, 1, Logros(5, 10), eva: 6);   // hace ~19 días
        m.NuevaSesion(p, 4, 20, Logros(9, 10), eva: 3);  // hoy-0
        var s = new ReporteService(m.PacienteRepo, m.UmbralRepo, m.Usuario, m.Reloj);
        var todo = (await s.PorPacienteAsync(p.Id, "todo"))!;
        Assert.Equal(2, todo.AdherenciaSemanal.Count);
        Assert.Equal(2, todo.EvaPorSesion.Count);
        Assert.Equal(2, todo.Tug.Count);
        Assert.Equal(5, todo.Sppb.Inicial); Assert.Equal(6, todo.Sppb.Actual);
        var mes = (await s.PorPacienteAsync(p.Id, "mes"))!;
        Assert.Equal(2, mes.SesionesRealizadas);          // ambas dentro de 30 días
        m.Sesiones[0].Fecha = m.Ahora.AddDays(-45);
        Assert.Single((await s.PorPacienteAsync(p.Id, "mes"))!.AdherenciaSemanal);
        await Assert.ThrowsAsync<Common.ValidacionException>(() => s.PorPacienteAsync(p.Id, "anio"));
    }

    private static Cita Pasada(Mundo m, Paciente p, int diasAtras, EstadoConfirmacion e) => new()
    {
        PacienteId = p.Id, Paciente = p, Tipo = TipoCita.SesionSupervisada, Confirmacion = e,
        Inicio = m.Ahora.AddDays(-diasAtras), Fin = m.Ahora.AddDays(-diasAtras).AddHours(1)
    };

    private static Task<PanelDto> Panel(Mundo m) =>
        new PanelService(m.PacienteRepo, m.CitaRepo, m.ConfigRepo, m.UmbralRepo, m.Usuario, m.Reloj).ObtenerAsync();

    [Fact]
    public async Task Alerta_de_inasistencias_seguidas_al_llegar_al_umbral()
    {
        var m = new Mundo(); var p = ConEvaluaciones(m);
        m.Citas.Add(Pasada(m, p, 9, EstadoConfirmacion.Asistio));
        m.Citas.Add(Pasada(m, p, 5, EstadoConfirmacion.NoAsistio));
        Assert.DoesNotContain((await Panel(m)).Alertas, a => a.Titulo.Contains("inasistencias"));   // 1 < umbral 2
        m.Citas.Add(Pasada(m, p, 2, EstadoConfirmacion.NoAsistio));
        var alerta = Assert.Single((await Panel(m)).Alertas, a => a.Titulo.Contains("2 inasistencias seguidas"));
        Assert.Equal("alta", alerta.Severidad);
        Assert.Equal(p.Id, alerta.PacienteId);
    }

    [Fact]
    public async Task Asistir_despues_de_faltar_desactiva_la_alerta()
    {
        var m = new Mundo(); var p = ConEvaluaciones(m);
        m.Citas.Add(Pasada(m, p, 6, EstadoConfirmacion.NoAsistio));
        m.Citas.Add(Pasada(m, p, 4, EstadoConfirmacion.NoAsistio));
        m.Citas.Add(Pasada(m, p, 2, EstadoConfirmacion.Asistio));
        Assert.DoesNotContain((await Panel(m)).Alertas, a => a.Titulo.Contains("inasistencias"));
    }

    [Fact]
    public async Task Panel_cuenta_pacientes_alertas_y_agenda_de_hoy()
    {
        var m = new Mundo(); var p = ConEvaluaciones(m);
        p.Antecedente!.UsaHipotensores = true;
        m.NuevaSesion(p, 3, 6, Logros(7, 10));          // 70% < meta 80%
        m.Citas.Add(new Cita { PacienteId = p.Id, Paciente = p, Tipo = TipoCita.SesionSupervisada, Inicio = m.Ahora.AddHours(2), Fin = m.Ahora.AddHours(3) });
        m.Citas.Add(new Cita { PacienteId = p.Id, Paciente = p, Tipo = TipoCita.SesionSupervisada, Inicio = m.Ahora.AddHours(4), Fin = m.Ahora.AddHours(5), Confirmacion = EstadoConfirmacion.Cancelada });
        var panel = await new PanelService(m.PacienteRepo, m.CitaRepo, m.ConfigRepo, m.UmbralRepo, m.Usuario, m.Reloj).ObtenerAsync();
        Assert.Equal(1, panel.Resumen.PacientesEnPrograma);
        Assert.Equal(1, panel.Resumen.SesionesHoy);      // la cancelada no cuenta
        Assert.Equal(1, panel.Resumen.ConRiesgoCaidas);  // TUG 19,6 no, pero VM 0,78 < 0,8
        Assert.Contains(panel.Alertas, a => a.Titulo.Contains("adherencia baja") && a.Severidad == "alta");
        Assert.Contains(panel.Alertas, a => a.Titulo.Contains("hipotensores"));
        var fila = Assert.Single(panel.Pacientes);
        Assert.Equal("B + E", fila.Programa);
        Assert.Equal("Tendinopatía patelar", fila.Diagnostico);
        Assert.Contains("Semana 4", Assert.Single(panel.AgendaHoy).Detalle);
    }

    [Fact]
    public async Task Alerta_de_reevaluacion_cuando_se_alcanza_la_semana_6_sin_evaluacion_intermedia()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(semana: 6);
        var panel = await new PanelService(m.PacienteRepo, m.CitaRepo, m.ConfigRepo, m.UmbralRepo, m.Usuario, m.Reloj).ObtenerAsync();
        Assert.Contains(panel.Alertas, a => a.Titulo.Contains("reevaluación SPPB") && a.Severidad == "info");
    }

    [Fact]
    public async Task Panel_de_kinesiologo_solo_incluye_sus_pacientes()
    {
        var m = new Mundo(); m.Usuario.EsAdministrador = false; m.Usuario.Id = "kine-1";
        m.NuevoPaciente("Ana", "12345678-5", kine: "kine-1"); m.NuevoPaciente("Beto", "11111111-1", kine: "kine-2");
        var panel = await new PanelService(m.PacienteRepo, m.CitaRepo, m.ConfigRepo, m.UmbralRepo, m.Usuario, m.Reloj).ObtenerAsync();
        Assert.Equal("Ana", Assert.Single(panel.Pacientes).Nombre);
    }
}
