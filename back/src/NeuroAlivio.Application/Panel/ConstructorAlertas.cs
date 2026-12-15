using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Panel;

/// <summary>Alertas activas por paciente para el panel (adherencia, inasistencias seguidas, fármacos a vigilar, reevaluación, sesión suspendida).</summary>
public static class ConstructorAlertas
{
    public static IReadOnlyList<PanelAlertaDto> Para(Paciente p, ConfiguracionConsulta cfg, Umbrales u, int inasistenciasSeguidas = 0)
    {
        var l = new List<PanelAlertaDto>();
        var plan = p.PlanVigente();
        if (plan is null) return l;
        var propias = p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();

        var semanal = CalculoAdherencia.PorSemana(propias);
        if (semanal.Count > 0 && semanal[^1].Logro < u.MetaAdherencia)
        {
            var (sem, logro) = semanal[^1];
            var extra = cfg.AccionBajaAdherencia == AccionBajaAdherencia.SugerirMantener ? $" Se mantiene la dosificación en semana {plan.SemanaActual}." : "";
            l.Add(new(p.Id, $"{p.NombreCompleto} · adherencia baja en semana {sem}", $"Completó el {Math.Round(logro * 100)}% de los ejercicios.{extra}", "alta"));
        }

        if (inasistenciasSeguidas >= u.Inasistencias)
            l.Add(new(p.Id, $"{p.NombreCompleto} · {inasistenciasSeguidas} inasistencias seguidas", "No asistió a sus últimas citas. Contactar al paciente o a su cuidador para retomar el programa.", "alta"));

        var a = p.Antecedente;
        if (a?.UsaHipotensores == true) l.Add(new(p.Id, $"{p.NombreCompleto} · usa hipotensores", "Vigilar mareo ortostático al ponerse de pie.", "alta"));
        if (a?.UsaHipoglucemiantes == true) l.Add(new(p.Id, $"{p.NombreCompleto} · usa hipoglucemiantes", "Verificar glicemia y colación antes de la sesión.", "alta"));

        var semanasReeval = cfg.SemanasReevaluacion().Where(w => w <= plan.SemanaActual).ToList();
        var hechas = p.EvaluacionesFuncionales.Count(e => e.Tipo != TipoEvaluacion.Ingreso);
        if (semanasReeval.Count > hechas)
            l.Add(new(p.Id, $"{p.NombreCompleto} · reevaluación SPPB", $"Corresponde en semana {semanasReeval[hechas]} para evaluar cambio de nivel.", "info"));

        var ultima = propias.OrderByDescending(s => s.Fecha).FirstOrDefault();
        if (ultima?.Estado == EstadoSesion.Suspendida)
            l.Add(new(p.Id, $"{p.NombreCompleto} · última sesión suspendida", $"Bandera roja: {string.Join(", ", ultima.BanderasRojas)}. Revisar antes de la próxima sesión.", "alta"));
        return l;
    }
}
