using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Entities;

public class SignosVitales
{
    public int? PaSistolica { get; set; }
    public int? PaDiastolica { get; set; }
    public int? FrecuenciaCardiaca { get; set; }
    public int? SpO2 { get; set; }
    public int? Borg { get; set; } // 0-10
}

public class Sesion : EntidadClinica
{
    public Guid PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public Guid PlanTratamientoId { get; set; }
    public PlanTratamiento? Plan { get; set; }
    public int Semana { get; set; }
    public int NumeroSesion { get; set; }
    public DateTimeOffset Fecha { get; set; }
    public Dosificacion Dosificacion { get; set; } = Dosificacion.Mantener;
    public SignosVitales Pre { get; set; } = new();
    public SignosVitales Post { get; set; } = new();
    public int? EvaBasal { get; set; }
    public int? EvaPost { get; set; }
    public List<BanderaRoja> BanderasRojas { get; set; } = new();
    public EstadoSesion Estado { get; set; } = EstadoSesion.Borrador;
    public string? Observaciones { get; set; }
    public string? IndicacionesDomicilio { get; set; }
    public ICollection<RegistroEjercicio> Registros { get; set; } = new List<RegistroEjercicio>();

    /// <summary>Fracción 0..1 de logro de la sesión.</summary>
    public decimal PorcentajeLogrado => CalculoLogroSesion.Calcular(Registros.Select(r => r.Logrado));
}
