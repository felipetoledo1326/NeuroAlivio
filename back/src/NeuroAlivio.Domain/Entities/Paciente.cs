using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Domain.Entities;

public class Paciente : EntidadClinica
{
    public string NombreCompleto { get; set; } = string.Empty;
    public Rut Rut { get; set; } = null!;
    public DateOnly FechaNacimiento { get; set; }
    public Sexo Sexo { get; set; }
    public string? Telefono { get; set; }
    public string? Prevision { get; set; }
    public string? CuidadorNombre { get; set; }
    public string? CuidadorTelefono { get; set; }
    public string? MedicoTratante { get; set; }
    public AyudaTecnica AyudaTecnica { get; set; } = AyudaTecnica.Ninguna;
    public EstadoPaciente Estado { get; set; } = EstadoPaciente.EnEspera;
    public DateTimeOffset? ConsentimientoEn { get; set; }
    /// <summary>Usuario (kinesiólogo) responsable; un Kinesiólogo solo ve a sus pacientes.</summary>
    public string? KinesiologoId { get; set; }

    public AntecedenteClinico? Antecedente { get; set; }
    public ICollection<EvaluacionMedicaPrevia> EvaluacionesMedicas { get; set; } = new List<EvaluacionMedicaPrevia>();
    public ICollection<EvaluacionFuncional> EvaluacionesFuncionales { get; set; } = new List<EvaluacionFuncional>();
    public ICollection<PlanTratamiento> Planes { get; set; } = new List<PlanTratamiento>();
    public ICollection<Sesion> Sesiones { get; set; } = new List<Sesion>();

    public int Edad(DateOnly hoy)
    {
        var edad = hoy.Year - FechaNacimiento.Year;
        if (hoy < FechaNacimiento.AddYears(edad)) edad--;
        return edad;
    }

    /// <summary>Si la evaluación médica previa tiene alguna contraindicación, el paciente queda EnEspera.</summary>
    public void AplicarEvaluacionMedica(EvaluacionMedicaPrevia evaluacion)
    {
        if (evaluacion.TieneContraindicaciones) Estado = EstadoPaciente.EnEspera;
    }
}
