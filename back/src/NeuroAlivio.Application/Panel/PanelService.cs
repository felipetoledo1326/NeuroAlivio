using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Panel;

public sealed class PanelService(
    IPacienteRepository pacientes, ICitaRepository citas, IConfiguracionRepository configuracion,
    IUmbralAlertaRepository umbralesRepo, IUsuarioActual usuario, IReloj reloj) : IPanelService
{
    public async Task<PanelDto> ObtenerAsync(CancellationToken ct = default)
    {
        var ahora = reloj.Ahora;
        var hoy = DateOnly.FromDateTime(ahora.DateTime);
        var cfg = await configuracion.ObtenerAsync(ct);
        var u = await Umbrales.CargarAsync(umbralesRepo, ct);
        var lista = await pacientes.ListarEnProgramaAsync(usuario.AlcanceKinesiologoId, ct);
        var porId = lista.ToDictionary(p => p.Id);

        var desde = ZonaHoraria.InicioDelDia(hoy);
        var citasHoy = (await citas.ListarPorRangoAsync(desde, desde.AddDays(1), ct))
            .Where(c => c.Confirmacion != EstadoConfirmacion.Cancelada && c.Tipo != TipoCita.Bloqueo
                        && c.PacienteId is { } id && porId.ContainsKey(id)).ToList();

        var agenda = citasHoy.Select(c =>
        {
            var p = porId[c.PacienteId!.Value];
            var plan = p.PlanVigente();
            var detalle = plan is null ? c.Tipo.ToString()
                : $"Semana {plan.SemanaActual} · Programa {plan.Etiqueta()} · " + c.Tipo switch
                {
                    TipoCita.SesionSupervisada => $"Sesión {p.Sesiones.Count(s => s.PlanTratamientoId == plan.Id) + 1}",
                    TipoCita.Reevaluacion => "Reevaluación",
                    _ => "Evaluación de ingreso"
                };
            return new PanelAgendaDto(c.Id, p.Id, ZonaHoraria.ALocal(c.Inicio).ToString("HH:mm"), p.NombreCompleto, c.Tipo.ToString(), detalle);
        }).ToList();

        var asistencia = (await citas.ListarAsistenciaAsync(lista.Select(p => p.Id).ToList(), ahora, ct))
            .GroupBy(c => c.PacienteId!.Value).ToDictionary(g => g.Key, g => CalculoInasistencias.Seguidas(g));

        var filas = new List<PanelPacienteDto>();
        var alertas = new List<PanelAlertaDto>();
        var logros4 = new List<decimal>();
        var conRiesgo = 0;
        foreach (var p in lista)
        {
            var plan = p.PlanVigente();
            if (plan is null) continue;
            var propias = p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();
            var semanal = CalculoAdherencia.PorSemana(propias);
            logros4.AddRange(semanal.Where(s => s.Semana > plan.SemanaActual - 4).Select(s => s.Logro));
            var evals = p.EvaluacionesFuncionales.OrderBy(e => e.Fecha).ToList();
            if (evals.LastOrDefault()?.RiesgoCaidas == true) conRiesgo++;
            filas.Add(new PanelPacienteDto(
                p.Id, p.NombreCompleto, Iniciales.De(p.NombreCompleto).Replace(".", ""), p.Edad(hoy), PrimeraLinea(p.Antecedente?.DiagnosticosComorbilidades),
                plan.Etiqueta(), plan.SemanaActual, plan.DuracionCicloSemanas, CalculoAdherencia.Promedio(propias),
                evals.FirstOrDefault()?.SppbTotal, evals.Count > 0 ? evals[^1].SppbTotal : null,
                propias.Count == 0 ? null : propias.Max(s => s.Fecha).FechaLocal()));
            alertas.AddRange(ConstructorAlertas.Para(p, cfg, u, asistencia.GetValueOrDefault(p.Id)));
        }

        var proxima = citasHoy.Where(c => c.Inicio >= ahora).OrderBy(c => c.Inicio).FirstOrDefault();
        var resumen = new PanelResumenDto(
            citasHoy.Count(c => c.Tipo == TipoCita.SesionSupervisada), proxima is null ? null : ZonaHoraria.ALocal(proxima.Inicio).ToString("HH:mm"),
            filas.Count, conRiesgo, logros4.Count == 0 ? null : logros4.Average(), alertas.Count);
        return new PanelDto(hoy, resumen, agenda, alertas, filas);
    }

    private static string? PrimeraLinea(string? dx) =>
        string.IsNullOrWhiteSpace(dx) ? null : dx.Split(['\n', '·', ',', ';'], 2, StringSplitOptions.TrimEntries)[0];
}
