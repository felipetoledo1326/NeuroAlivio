namespace NeuroAlivio.Application.Configuracion;

/// <summary>Día = nombre de DayOfWeek en inglés (Monday…); horas en formato HH:mm.</summary>
public sealed record HorarioDto(string Dia, string Apertura, string Cierre);

public sealed record UmbralDto(string Clave, decimal Valor, string Descripcion);

public sealed record ConfiguracionDto
{
    // Consulta
    public string Nombre { get; init; } = "";
    public string? ProfesionalResponsable { get; init; }
    public string? RegistroSuperintendenciaSalud { get; init; }
    public string? Telefono { get; init; }
    public string? Direccion { get; init; }
    public string Modalidad { get; init; } = "SoloConsulta";
    // Horario y agenda
    public List<HorarioDto> Horario { get; init; } = [];
    public int DuracionSesionSupervisadaMin { get; init; }
    public int DuracionReevaluacionMin { get; init; }
    public int DuracionEvaluacionIngresoMin { get; init; }
    public int TiempoEntrePacientesMin { get; init; }
    public int SesionesPorSemanaPorDefecto { get; init; }
    // Programa clínico
    public int DuracionCicloSemanas { get; init; }
    public string Reevaluacion { get; init; } = "InicioSemana6Semana12";
    public string AccionBajaAdherencia { get; init; } = "SugerirMantener";
    public List<string> ProgramasHabilitados { get; init; } = [];
    public bool ComponenteEHabilitado { get; init; }
    public bool IsometricosHabilitados { get; init; }
    public bool AtencionDomicilio { get; init; }
    // Notificaciones
    public bool RecordatorioPaciente { get; init; }
    public bool CopiarRecordatorioCuidador { get; init; }
    public bool AlertaBanderaRoja { get; init; }
    public bool AvisoAdherenciaBajaMeta { get; init; }
    public bool ResumenSemanal { get; init; }
    public bool ReporteMensualMedico { get; init; }
    // App y calendario
    public bool NotificacionesPush { get; init; }
    public bool TrabajoSinConexion { get; init; }
    public bool SincronizarCalendario { get; init; }
    public List<string> CalendariosConectados { get; init; } = [];
    public string PrivacidadCalendario { get; init; } = "TipoEIniciales";
    // Seguridad y datos
    public bool VerificacionDosPasos { get; init; }
    public int CierreInactividadMin { get; init; }
    public int ConservacionFichasAnios { get; init; }
    public string Respaldo { get; init; } = "Diario";
    // Umbrales de alerta (solo lectura aquí; se editan con PUT /umbrales/{clave})
    public List<UmbralDto> Umbrales { get; init; } = [];
}

public sealed record ActualizarUmbralDto(decimal Valor);

public interface IConfiguracionService
{
    Task<ConfiguracionDto> ObtenerAsync(CancellationToken ct = default);
    Task<ConfiguracionDto> ActualizarAsync(ConfiguracionDto dto, CancellationToken ct = default);
    Task<UmbralDto?> ActualizarUmbralAsync(string clave, decimal valor, CancellationToken ct = default);
}
