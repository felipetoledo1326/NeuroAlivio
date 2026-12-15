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
    public string? Objetivos { get; set; }
    public DateOnly FechaInicio { get; set; }
    public ICollection<Sesion> Sesiones { get; set; } = new List<Sesion>();
}
