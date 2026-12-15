using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Configuracion;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Tests;

public class AgendaConfigTests
{
    private static AgendaAppService Agenda(Mundo m) => new(m.CitaRepo, m.PlanRepo, m.Uow, new CitaValidator(), m.Usuario, m.PacienteRepo);

    private static CitaDto Cita(Mundo m, Guid? paciente, string tipo = "SesionSupervisada", bool repite = false, int hora = 10) =>
        new(Guid.NewGuid(), paciente, tipo, new DateTimeOffset(2026, 3, 2, hora, 0, 0, TimeSpan.FromHours(-3)),
            new DateTimeOffset(2026, 3, 2, hora, 45, 0, TimeSpan.FromHours(-3)), "Pendiente", false, false, repite, true);

    [Fact]
    public async Task Cita_sin_paciente_solo_se_permite_como_bloqueo()
    {
        var m = new Mundo(); var s = Agenda(m);
        await Assert.ThrowsAsync<ValidacionException>(() => s.CrearAsync(Cita(m, null)));
        Assert.Null((await s.CrearAsync(Cita(m, null, "Bloqueo"))).PacienteId);
    }

    [Fact]
    public async Task Repeticion_semanal_crea_una_cita_por_semana_del_ciclo()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(semana: 1);
        p.Planes.First().FechaInicio = new DateOnly(2026, 3, 2);
        await Agenda(m).CrearAsync(Cita(m, p.Id, repite: true));
        Assert.Equal(12, m.Citas.Count);
    }

    [Fact]
    public async Task Rechaza_citas_que_se_solapan_pero_no_las_canceladas()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); var s = Agenda(m);
        await s.CrearAsync(Cita(m, p.Id));
        var ex = await Assert.ThrowsAsync<ValidacionException>(() => s.CrearAsync(Cita(m, p.Id)));
        Assert.Contains("inicio", ex.Errores.Keys);
        m.Citas[0].Confirmacion = EstadoConfirmacion.Cancelada;
        await s.CrearAsync(Cita(m, p.Id));   // ya no hay conflicto
    }

    [Fact]
    public async Task Una_repeticion_en_conflicto_cancela_toda_la_creacion()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); p.Planes.First().FechaInicio = new DateOnly(2026, 3, 2);
        var s = Agenda(m);
        await s.CrearAsync(Cita(m, null, "Bloqueo") with { Inicio = new DateTimeOffset(2026, 3, 16, 10, 0, 0, TimeSpan.FromHours(-3)), Fin = new DateTimeOffset(2026, 3, 16, 11, 0, 0, TimeSpan.FromHours(-3)) });
        await Assert.ThrowsAsync<ValidacionException>(() => s.CrearAsync(Cita(m, p.Id, repite: true)));
        Assert.Single(m.Citas);
    }

    [Fact]
    public async Task Semana_oculta_programa_a_recepcion_y_filtra_por_kinesiologo()
    {
        var m = new Mundo();
        var propio = m.NuevoPaciente("Ana", "12345678-5", kine: "kine-1"); var ajeno = m.NuevoPaciente("Beto", "11111111-1", kine: "kine-2");
        m.Citas.Add(new Cita { PacienteId = propio.Id, Paciente = propio, Tipo = TipoCita.SesionSupervisada, Inicio = new DateTimeOffset(2026, 3, 2, 10, 0, 0, TimeSpan.FromHours(-3)), Fin = new DateTimeOffset(2026, 3, 2, 10, 45, 0, TimeSpan.FromHours(-3)) });
        m.Citas.Add(new Cita { PacienteId = ajeno.Id, Paciente = ajeno, Tipo = TipoCita.SesionSupervisada, Inicio = new DateTimeOffset(2026, 3, 3, 10, 0, 0, TimeSpan.FromHours(-3)), Fin = new DateTimeOffset(2026, 3, 3, 10, 45, 0, TimeSpan.FromHours(-3)) });
        var lunes = new DateOnly(2026, 3, 2);

        m.Usuario.EsAdministrador = false; m.Usuario.Id = "kine-1";   // kinesiólogo
        var kine = Assert.Single(await Agenda(m).ObtenerSemanaAsync(lunes));
        Assert.Equal("B + E", kine.Programa);
        Assert.Equal("A.", kine.Iniciales);

        m.Usuario.TieneAccesoClinico = false;                           // recepción: ve toda la agenda, sin datos clínicos
        var recep = await Agenda(m).ObtenerSemanaAsync(lunes);
        Assert.Equal(2, recep.Count);
        Assert.All(recep, c => Assert.Null(c.Programa));
    }

    [Fact]
    public async Task Cambia_confirmacion_y_valida_el_estado()
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); var s = Agenda(m);
        var c = await s.CrearAsync(Cita(m, p.Id));
        Assert.Equal("Confirmada", (await s.CambiarConfirmacionAsync(c.Id, "Confirmada"))!.Confirmacion);
        Assert.Null(await s.CambiarConfirmacionAsync(Guid.NewGuid(), "Confirmada"));
        await Assert.ThrowsAsync<ValidacionException>(() => s.CambiarConfirmacionAsync(c.Id, "Quizas"));
    }

    [Theory]
    [InlineData(480, true)]   // 8 h es el máximo permitido
    [InlineData(481, false)]
    [InlineData(6045, false)]
    public async Task Duracion_maxima_de_una_cita(int minutos, bool valida)
    {
        var m = new Mundo(); var p = m.NuevoPaciente(); var s = Agenda(m);
        var c = Cita(m, p.Id);
        c = c with { Fin = c.Inicio.AddMinutes(minutos) };
        if (valida) await s.CrearAsync(c);
        else
        {
            var ex = await Assert.ThrowsAsync<ValidacionException>(() => s.CrearAsync(c));
            Assert.Contains("no puede durar más de 8 horas", ex.Errores.Values.SelectMany(v => v).Single());
        }
    }

    [Fact]
    public async Task Busqueda_de_pacientes_para_agenda_solo_da_id_nombre_e_iniciales()
    {
        var m = new Mundo(); m.NuevoPaciente("Rosa Pérez"); m.NuevoPaciente("Luis Soto", rut: "5000001-K");
        m.Usuario.EsAdministrador = false; m.Usuario.TieneAccesoClinico = false; // Recepción
        var s = Agenda(m);
        var todos = await s.BuscarPacientesAsync(null);
        Assert.Equal(2, todos.Count);
        var uno = Assert.Single(await s.BuscarPacientesAsync("Luis"));
        Assert.Equal("L.S.", uno.Iniciales);
    }

    [Fact]
    public async Task Kinesiologo_solo_busca_sus_pacientes_en_agenda()
    {
        var m = new Mundo(); m.NuevoPaciente("Rosa Pérez", kine: "kine-1"); m.NuevoPaciente("Luis Soto", rut: "5000001-K", kine: "otro");
        m.Usuario.EsAdministrador = false; // Kinesiólogo con acceso clínico
        var lista = await Agenda(m).BuscarPacientesAsync(null);
        Assert.Equal("Rosa Pérez", Assert.Single(lista).Nombre);
    }

    private static ConfiguracionService Config(Mundo m) => new(m.ConfigRepo, m.UmbralRepo, m.Uow, new ConfiguracionValidator());

    [Fact]
    public async Task Configuracion_round_trip_y_validaciones()
    {
        var m = new Mundo(); var s = Config(m);
        var dto = (await s.ObtenerAsync()) with
        {
            Nombre = "NeuroAlivio", Horario = [new HorarioDto("Monday", "09:00", "18:00")], DuracionSesionSupervisadaMin = 45,
            ProgramasHabilitados = ["B", "C1"], CalendariosConectados = ["Google"], Modalidad = "ConsultaYDomicilio",
        };
        var guardado = await s.ActualizarAsync(dto);
        Assert.Equal("09:00", Assert.Single(guardado.Horario).Apertura);
        Assert.Equal(["B", "C1"], guardado.ProgramasHabilitados);
        Assert.Equal(["Google"], m.Config.CalendariosConectados.Select(c => c.ToString()));

        await Assert.ThrowsAsync<ValidacionException>(() => s.ActualizarAsync(dto with { ConservacionFichasAnios = 10 }));   // mínimo 15 años
        await Assert.ThrowsAsync<ValidacionException>(() => s.ActualizarAsync(dto with { Horario = [new HorarioDto("Monday", "18:00", "09:00")] }));
        await Assert.ThrowsAsync<ValidacionException>(() => s.ActualizarAsync(dto with { Modalidad = "Otra" }));
    }

    [Fact]
    public async Task Actualiza_umbrales_con_limites()
    {
        var m = new Mundo();
        m.Umbrales.Add(new UmbralAlerta { Clave = UmbralAlerta.Claves.EvaMaxima, Valor = 3, Descripcion = "EVA" });
        var s = Config(m);
        Assert.Equal(4, (await s.ActualizarUmbralAsync(UmbralAlerta.Claves.EvaMaxima, 4))!.Valor);
        await Assert.ThrowsAsync<ValidacionException>(() => s.ActualizarUmbralAsync(UmbralAlerta.Claves.EvaMaxima, 11));
        Assert.Null(await s.ActualizarUmbralAsync("NO_EXISTE", 1));
    }
}
