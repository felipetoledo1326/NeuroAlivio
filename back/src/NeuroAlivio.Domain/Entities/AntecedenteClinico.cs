using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.Entities;

public class AntecedenteClinico : EntidadClinica
{
    public Guid PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public string? DiagnosticosComorbilidades { get; set; }
    public string? Farmacos { get; set; }
    public bool UsaHipotensores { get; set; }
    public bool UsaPsicofarmacos { get; set; }
    public bool UsaHipoglucemiantes { get; set; }
    public int CaidasUltimoAnio { get; set; }
    /// <summary>Minutos que camina sin ayuda.</summary>
    public int MinutosCaminaSinAyuda { get; set; }
}
