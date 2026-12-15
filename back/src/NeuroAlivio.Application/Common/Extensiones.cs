using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Common;

internal static class Extensiones
{
    public static DateOnly FechaLocal(this DateTimeOffset f) => DateOnly.FromDateTime(ZonaHoraria.ALocal(f).DateTime);

    public static ValidacionException Error(string campo, string mensaje) =>
        new(new Dictionary<string, string[]> { [campo] = [mensaje] });

    public static string Etiqueta(this PlanTratamiento p) => p.Programa + (p.ComponenteE ? " + E" : "");

    /// <summary>Plan en curso: el más reciente.</summary>
    public static PlanTratamiento? PlanVigente(this Paciente p) => p.Planes.OrderByDescending(x => x.FechaInicio).FirstOrDefault();

    public static IEnumerable<int> SemanasReevaluacion(this ConfiguracionConsulta c) =>
        c.Reevaluacion == PlanReevaluacion.InicioSemana6Semana12 ? [6, 12] : [12];

    public static IReadOnlyList<string> AlertasClinicas(AntecedenteClinico? a, PlanTratamiento? plan, Umbrales u)
    {
        var l = new List<string>();
        if (a?.UsaHipotensores == true) l.Add("Usa hipotensores: vigilar mareo ortostático al ponerse de pie.");
        if (a?.UsaHipoglucemiantes == true) l.Add("Usa hipoglucemiantes: verificar glicemia y colación antes de la sesión; suspender ante hipoglicemia.");
        if (a?.UsaPsicofarmacos == true) l.Add("Usa psicofármacos: vigilar somnolencia y equilibrio durante la sesión.");
        if (plan?.BloqueIsometricosTendinopatia == true) l.Add($"Tendinopatía: dolor permitido ≤ {u.EvaMax:0}/10 y que ceda al soltar.");
        if (plan?.ComponenteE == true) l.Add("Equilibrio siempre con apoyo y supervisión.");
        return l;
    }

    public static IReadOnlyList<Sesion> Completadas(this IEnumerable<Sesion> s) => s.Where(x => x.Estado == EstadoSesion.Completada).ToList();
}
