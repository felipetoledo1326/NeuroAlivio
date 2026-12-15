using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Sesiones;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Pacientes;

public static class FichaMappings
{
    public static EvaluacionResumenDto ADto(this EvaluacionFuncional e) => new(
        e.Fecha, e.Tipo.ToString(), e.SppbTotal, e.EquilibrioPiesJuntos + e.EquilibrioSemitandem + e.EquilibrioTandem,
        e.Marcha4m, e.LevantarseSilla, e.VelocidadMarchaMs, e.TugSegundos, e.SitToStand30s, e.EvaBasal);

    public static SignosVitalesDto ADto(this SignosVitales s) => new(s.PaSistolica, s.PaDiastolica, s.FrecuenciaCardiaca, s.SpO2, s.Borg);

    public static SesionFichaDto AFichaDto(this Sesion s) => new(
        s.Id, s.Semana, s.NumeroSesion, s.Fecha.FechaLocal(), s.Estado.ToString(), s.EvaBasal, s.EvaPost, s.PorcentajeLogrado,
        s.Pre.ADto(), s.Post.ADto(), CalculoAdherencia.PorBloque([s]).ToDictionary(k => k.Key.ToString(), k => k.Value),
        s.BanderasRojas.Select(b => b.ToString()).ToList(), s.Observaciones, s.IndicacionesDomicilio);

    public static PacienteFichaDto AFicha(this Paciente p, DateOnly hoy, ConfiguracionConsulta cfg, Umbrales u)
    {
        var plan = p.PlanVigente();
        var evals = p.EvaluacionesFuncionales.OrderBy(e => e.Fecha).ToList();
        var actual = evals.LastOrDefault();
        var a = p.Antecedente;
        var semana = plan?.SemanaActual ?? 0;
        var reeval = plan is null ? null : cfg.SemanasReevaluacion().Where(w => w >= semana).Select(w => (int?)w).FirstOrDefault();
        var sesionesPlan = plan is null ? [] : p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();

        var riesgo = new List<CriterioRiesgoDto>
        {
            new($"{u.Caidas} o más caídas último año", (a?.CaidasUltimoAnio ?? 0) >= u.Caidas),
            new($"TUG > {u.TugSegundos:0} s", evals.FirstOrDefault()?.TugSegundos > u.TugSegundos),
            new($"VM < {u.VelocidadMarchaMs:0.0#} m/s", evals.FirstOrDefault()?.VelocidadMarchaMs < u.VelocidadMarchaMs),
            new("Demencia", evals.Any(e => e.Demencia)),
        };

        return new PacienteFichaDto(
            p.Id, p.NombreCompleto, Iniciales.De(p.NombreCompleto).Replace(".", ""), p.Rut.ToString(), p.Edad(hoy), p.Sexo.ToString(),
            p.AyudaTecnica.ToString(), p.Estado.ToString(), p.Telefono, p.Prevision, p.MedicoTratante, p.CuidadorNombre, p.CuidadorTelefono,
            plan?.Id, plan?.Programa.ToString(), plan?.ComponenteE ?? false, semana, plan?.DuracionCicloSemanas ?? cfg.DuracionCicloSemanas,
            sesionesPlan.Count + 1, reeval,
            a?.DiagnosticosComorbilidades, a?.Farmacos, a?.UsaHipotensores ?? false, a?.UsaPsicofarmacos ?? false, a?.UsaHipoglucemiantes ?? false,
            a?.CaidasUltimoAnio ?? 0, TramoCaminata.TramoDesdeMinutos(a?.MinutosCaminaSinAyuda ?? 0),
            (plan?.Objetivos ?? []).OrderBy(o => o.CreadoEn).Select(o => new ObjetivoDto(o.Id, o.Texto, o.Logrado)).ToList(),
            Extensiones.AlertasClinicas(a, plan, u),
            evals.FirstOrDefault()?.ADto(), evals.Count > 1 ? actual!.ADto() : null, riesgo,
            p.Sesiones.OrderByDescending(s => s.Fecha).Take(30).Select(s => s.AFichaDto()).ToList());
    }
}
