using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Reportes;

public sealed class ReporteService(
    IPacienteRepository pacientes, IUmbralAlertaRepository umbralesRepo, IUsuarioActual usuario, IReloj reloj) : IReporteService
{
    public async Task<IReadOnlyList<CohorteFilaDto>> CohorteAsync(CancellationToken ct = default)
    {
        var u = await Umbrales.CargarAsync(umbralesRepo, ct);
        var lista = await pacientes.ListarEnProgramaAsync(usuario.AlcanceKinesiologoId, ct);
        var filas = new List<CohorteFilaDto>();
        foreach (var p in lista)
        {
            var plan = p.PlanVigente();
            if (plan is null) continue;
            var propias = p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();
            var evals = p.EvaluacionesFuncionales.OrderBy(e => e.Fecha).ToList();
            var semanal = CalculoAdherencia.PorSemana(propias);
            var vigilar = evals.LastOrDefault()?.VelocidadMarchaMs < u.VelocidadMarchaMs || semanal.Any(s => s.Logro < u.MetaAdherencia);
            filas.Add(new CohorteFilaDto(
                p.Id, p.NombreCompleto, plan.Etiqueta(), plan.SemanaActual, propias.Completadas().Count, Programadas(plan),
                CalculoAdherencia.Promedio(propias), evals.FirstOrDefault()?.SppbTotal, evals.Count > 0 ? evals[^1].SppbTotal : null,
                evals.FirstOrDefault()?.TugSegundos, evals.LastOrDefault()?.TugSegundos, vigilar ? "Vigilar" : "Progresa bien"));
        }
        return filas;
    }

    public async Task<ReportePacienteDto?> PorPacienteAsync(Guid pacienteId, string periodo, CancellationToken ct = default)
    {
        if (periodo is not ("mes" or "todo")) throw Extensiones.Error("periodo", "Usa «mes» o «todo».");
        var p = await pacientes.ObtenerFichaAsync(pacienteId, usuario.AlcanceKinesiologoId, ct);
        var plan = p?.PlanVigente();
        if (p is null || plan is null) return null;

        var u = await Umbrales.CargarAsync(umbralesRepo, ct);
        var ahora = reloj.Ahora;
        var propias = p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();
        var enPeriodo = periodo == "mes" ? propias.Where(s => s.Fecha >= ahora.AddDays(-30)).ToList() : propias;
        var evals = p.EvaluacionesFuncionales.OrderBy(e => e.Fecha).ToList();
        var ini = evals.FirstOrDefault(); var act = evals.Count > 1 ? evals[^1] : null;

        var porSesion = enPeriodo.Completadas().Where(s => s.EvaBasal.HasValue).OrderBy(s => s.Fecha)
            .Select(s => new PuntoEvaDto(s.NumeroSesion, s.EvaBasal!.Value)).ToList();

        return new ReportePacienteDto(
            p.Id, p.NombreCompleto, p.Edad(DateOnly.FromDateTime(ahora.DateTime)), p.Antecedente?.DiagnosticosComorbilidades,
            plan.Programa.ToString(), plan.ComponenteE, plan.SemanaActual, plan.DuracionCicloSemanas,
            periodo, enPeriodo.Completadas().Count, Programadas(plan),
            new(ini?.SppbTotal, act?.SppbTotal), new(ini?.VelocidadMarchaMs, act?.VelocidadMarchaMs), new(ini?.SitToStand30s, act?.SitToStand30s),
            evals.Where(e => e.TugSegundos.HasValue).Select(e => new PuntoTugDto(e.Fecha, e.Tipo.ToString(), e.TugSegundos!.Value)).ToList(),
            CalculoAdherencia.PorSemana(enPeriodo).Select(s => new PuntoSemanaDto(s.Semana, s.Logro)).ToList(), porSesion,
            CalculoAdherencia.PorBloque(enPeriodo).OrderBy(k => k.Key).Select(k => new LogroBloqueDto(k.Key.ToString(), k.Value)).ToList(),
            u.MetaAdherencia, u.VelocidadMarchaMs, u.TugSegundos);
    }

    private static int Programadas(PlanTratamiento plan) => plan.SemanaActual * plan.SesionesSupervisadasPorSemana;
}
