using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.Entities;

public class HorarioAtencion
{
    public DayOfWeek Dia { get; set; }
    public TimeOnly Apertura { get; set; }
    public TimeOnly Cierre { get; set; }
}

public class ConfiguracionConsulta : EntidadBase
{
    public string Nombre { get; set; } = "NeuroAlivio";
    public string? ProfesionalResponsable { get; set; }
    public string? RegistroSuperintendenciaSalud { get; set; }
    public List<HorarioAtencion> Horario { get; set; } = new();
    public int DuracionSesionSupervisadaMin { get; set; } = 45;
    public int DuracionReevaluacionMin { get; set; } = 60;
    public int DuracionEvaluacionIngresoMin { get; set; } = 60;
    public int TiempoEntrePacientesMin { get; set; } = 10;
}
