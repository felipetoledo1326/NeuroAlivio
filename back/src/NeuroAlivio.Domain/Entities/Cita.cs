using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

public class Cita : EntidadClinica
{
    /// <summary>Nulo en los bloqueos de agenda.</summary>
    public Guid? PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public TipoCita Tipo { get; set; }
    public DateTimeOffset Inicio { get; set; }
    public DateTimeOffset Fin { get; set; }
    public EstadoConfirmacion Confirmacion { get; set; } = EstadoConfirmacion.Pendiente;
    public bool RecordatorioWhatsApp { get; set; }
    public bool AvisarCuidador { get; set; }
    public bool RepetirSemanalHastaFinCiclo { get; set; }
    public bool SincronizarCalendario { get; set; } = true;
    public string? Notas { get; set; }
}
