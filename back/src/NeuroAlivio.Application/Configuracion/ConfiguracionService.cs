using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Configuracion;

public sealed class ConfiguracionService(
    IConfiguracionRepository repo, IUmbralAlertaRepository umbrales, IUnidadDeTrabajo uow, IValidator<ConfiguracionDto> validador) : IConfiguracionService
{
    public async Task<ConfiguracionDto> ObtenerAsync(CancellationToken ct = default) =>
        (await repo.ObtenerAsync(ct)).ADto(await umbrales.ListarAsync(ct));

    public async Task<ConfiguracionDto> ActualizarAsync(ConfiguracionDto d, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(d, ct);
        var c = await repo.ObtenerAsync(ct);
        c.Nombre = d.Nombre.Trim(); c.ProfesionalResponsable = d.ProfesionalResponsable; c.RegistroSuperintendenciaSalud = d.RegistroSuperintendenciaSalud;
        c.Telefono = d.Telefono; c.Direccion = d.Direccion; c.Modalidad = Enum.Parse<ModalidadAtencion>(d.Modalidad, true);
        c.Horario.Clear();
        foreach (var h in d.Horario)
            c.Horario.Add(new HorarioAtencion { Dia = Enum.Parse<DayOfWeek>(h.Dia, true), Apertura = TimeOnly.Parse(h.Apertura), Cierre = TimeOnly.Parse(h.Cierre) });
        c.DuracionSesionSupervisadaMin = d.DuracionSesionSupervisadaMin; c.DuracionReevaluacionMin = d.DuracionReevaluacionMin;
        c.DuracionEvaluacionIngresoMin = d.DuracionEvaluacionIngresoMin; c.TiempoEntrePacientesMin = d.TiempoEntrePacientesMin;
        c.SesionesPorSemanaPorDefecto = d.SesionesPorSemanaPorDefecto; c.DuracionCicloSemanas = d.DuracionCicloSemanas;
        c.Reevaluacion = Enum.Parse<PlanReevaluacion>(d.Reevaluacion, true);
        c.AccionBajaAdherencia = Enum.Parse<AccionBajaAdherencia>(d.AccionBajaAdherencia, true);
        c.ProgramasHabilitados = d.ProgramasHabilitados.Select(x => Enum.Parse<ProgramaVivifrail>(x, true)).Distinct().ToList();
        c.ComponenteEHabilitado = d.ComponenteEHabilitado; c.IsometricosHabilitados = d.IsometricosHabilitados; c.AtencionDomicilio = d.AtencionDomicilio;
        c.RecordatorioPaciente = d.RecordatorioPaciente; c.CopiarRecordatorioCuidador = d.CopiarRecordatorioCuidador;
        c.AlertaBanderaRoja = d.AlertaBanderaRoja; c.AvisoAdherenciaBajaMeta = d.AvisoAdherenciaBajaMeta;
        c.ResumenSemanal = d.ResumenSemanal; c.ReporteMensualMedico = d.ReporteMensualMedico;
        c.NotificacionesPush = d.NotificacionesPush; c.TrabajoSinConexion = d.TrabajoSinConexion; c.SincronizarCalendario = d.SincronizarCalendario;
        c.CalendariosConectados = d.CalendariosConectados.Select(x => Enum.Parse<ProveedorCalendario>(x, true)).Distinct().ToList();
        c.PrivacidadCalendario = Enum.Parse<PrivacidadCalendario>(d.PrivacidadCalendario, true);
        c.VerificacionDosPasos = d.VerificacionDosPasos; c.CierreInactividadMin = d.CierreInactividadMin;
        c.ConservacionFichasAnios = d.ConservacionFichasAnios; c.Respaldo = Enum.Parse<FrecuenciaRespaldo>(d.Respaldo, true);
        await uow.GuardarCambiosAsync(ct);
        return c.ADto(await umbrales.ListarAsync(ct));
    }

    public async Task<UmbralDto?> ActualizarUmbralAsync(string clave, decimal valor, CancellationToken ct = default)
    {
        var u = await umbrales.ObtenerPorClaveAsync(clave, ct);
        if (u is null) return null;
        var max = clave == UmbralAlerta.Claves.MetaAdherenciaPorcentaje ? 100m : clave == UmbralAlerta.Claves.EvaMaxima ? 10m : 1000m;
        if (valor <= 0 || valor > max) throw Extensiones.Error("valor", $"El valor debe ser mayor que 0 y no superar {max}.");
        u.Valor = valor;
        await uow.GuardarCambiosAsync(ct);
        return new UmbralDto(u.Clave, u.Valor, u.Descripcion);
    }
}

internal static class ConfiguracionMappings
{
    public static ConfiguracionDto ADto(this ConfiguracionConsulta c, IEnumerable<UmbralAlerta> umbrales) => new()
    {
        Nombre = c.Nombre, ProfesionalResponsable = c.ProfesionalResponsable, RegistroSuperintendenciaSalud = c.RegistroSuperintendenciaSalud,
        Telefono = c.Telefono, Direccion = c.Direccion, Modalidad = c.Modalidad.ToString(),
        Horario = c.Horario.OrderBy(h => h.Dia == DayOfWeek.Sunday ? 7 : (int)h.Dia)
            .Select(h => new HorarioDto(h.Dia.ToString(), h.Apertura.ToString("HH:mm"), h.Cierre.ToString("HH:mm"))).ToList(),
        DuracionSesionSupervisadaMin = c.DuracionSesionSupervisadaMin, DuracionReevaluacionMin = c.DuracionReevaluacionMin,
        DuracionEvaluacionIngresoMin = c.DuracionEvaluacionIngresoMin, TiempoEntrePacientesMin = c.TiempoEntrePacientesMin,
        SesionesPorSemanaPorDefecto = c.SesionesPorSemanaPorDefecto, DuracionCicloSemanas = c.DuracionCicloSemanas,
        Reevaluacion = c.Reevaluacion.ToString(), AccionBajaAdherencia = c.AccionBajaAdherencia.ToString(),
        ProgramasHabilitados = c.ProgramasHabilitados.Select(p => p.ToString()).ToList(),
        ComponenteEHabilitado = c.ComponenteEHabilitado, IsometricosHabilitados = c.IsometricosHabilitados, AtencionDomicilio = c.AtencionDomicilio,
        RecordatorioPaciente = c.RecordatorioPaciente, CopiarRecordatorioCuidador = c.CopiarRecordatorioCuidador,
        AlertaBanderaRoja = c.AlertaBanderaRoja, AvisoAdherenciaBajaMeta = c.AvisoAdherenciaBajaMeta,
        ResumenSemanal = c.ResumenSemanal, ReporteMensualMedico = c.ReporteMensualMedico,
        NotificacionesPush = c.NotificacionesPush, TrabajoSinConexion = c.TrabajoSinConexion, SincronizarCalendario = c.SincronizarCalendario,
        CalendariosConectados = c.CalendariosConectados.Select(p => p.ToString()).ToList(), PrivacidadCalendario = c.PrivacidadCalendario.ToString(),
        VerificacionDosPasos = c.VerificacionDosPasos, CierreInactividadMin = c.CierreInactividadMin,
        ConservacionFichasAnios = c.ConservacionFichasAnios, Respaldo = c.Respaldo.ToString(),
        Umbrales = umbrales.OrderBy(u => u.Clave).Select(u => new UmbralDto(u.Clave, u.Valor, u.Descripcion)).ToList(),
    };
}
