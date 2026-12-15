using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

public class PlanTratamiento : EntidadClinica
{
    public Guid PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public ProgramaVivifrail Programa { get; set; }
    public bool ComponenteE { get; set; }
    public int DuracionCicloSemanas { get; set; } = 12;
    public int SesionesSupervisadasPorSemana { get; set; } = 2;
    public int SemanaActual { get; set; } = 1;
    public bool BloqueIsometricosTendinopatia { get; set; }
    /// <summary>Descripción de un bloque adicional distinto de isométricos («Otro»).</summary>
    public string? BloqueAdicionalDescripcion { get; set; }
    public DateOnly FechaInicio { get; set; }
    public ICollection<ObjetivoTratamiento> Objetivos { get; set; } = new List<ObjetivoTratamiento>();
    public ICollection<Sesion> Sesiones { get; set; } = new List<Sesion>();

    /// <summary>Avanza a la semana siguiente sin pasar del fin del ciclo.</summary>
    public void AvanzarSemana() => SemanaActual = Math.Min(SemanaActual + 1, DuracionCicloSemanas);
}

public class ObjetivoTratamiento : EntidadClinica
{
    public Guid PlanTratamientoId { get; set; }
    public PlanTratamiento? Plan { get; set; }
    public string Texto { get; set; } = string.Empty;
    public bool Logrado { get; set; }
}
