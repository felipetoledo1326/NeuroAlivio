using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

public class HorarioAtencion
{
    public DayOfWeek Dia { get; set; }
    public TimeOnly Apertura { get; set; }
    public TimeOnly Cierre { get; set; }
}

public class ConfiguracionConsulta : EntidadBase
{
    // Consulta
    public string Nombre { get; set; } = "NeuroAlivio";
    public string? ProfesionalResponsable { get; set; }
    public string? RegistroSuperintendenciaSalud { get; set; }
    public string? Telefono { get; set; }
    public string? Direccion { get; set; }
    public ModalidadAtencion Modalidad { get; set; } = ModalidadAtencion.SoloConsulta;

    // Horario y agenda
    public List<HorarioAtencion> Horario { get; set; } = new();
    public int DuracionSesionSupervisadaMin { get; set; } = 45;
    public int DuracionReevaluacionMin { get; set; } = 60;
    public int DuracionEvaluacionIngresoMin { get; set; } = 60;
    public int TiempoEntrePacientesMin { get; set; } = 10;
    public int SesionesPorSemanaPorDefecto { get; set; } = 2;

    // Programa clínico
    public int DuracionCicloSemanas { get; set; } = 12;
    public PlanReevaluacion Reevaluacion { get; set; } = PlanReevaluacion.InicioSemana6Semana12;
    public AccionBajaAdherencia AccionBajaAdherencia { get; set; } = AccionBajaAdherencia.SugerirMantener;
    public List<ProgramaVivifrail> ProgramasHabilitados { get; set; } = new()
        { ProgramaVivifrail.A, ProgramaVivifrail.B, ProgramaVivifrail.C1, ProgramaVivifrail.C2, ProgramaVivifrail.D };
    public bool ComponenteEHabilitado { get; set; } = true;
    public bool IsometricosHabilitados { get; set; } = true;
    public bool AtencionDomicilio { get; set; }

    // Notificaciones
    public bool RecordatorioPaciente { get; set; } = true;
    public bool CopiarRecordatorioCuidador { get; set; } = true;
    public bool AlertaBanderaRoja { get; set; } = true;
    public bool AvisoAdherenciaBajaMeta { get; set; } = true;
    public bool ResumenSemanal { get; set; } = true;
    public bool ReporteMensualMedico { get; set; }

    // App y calendario
    public bool NotificacionesPush { get; set; } = true;
    public bool TrabajoSinConexion { get; set; } = true;
    public bool SincronizarCalendario { get; set; } = true;
    public List<ProveedorCalendario> CalendariosConectados { get; set; } = new();
    public PrivacidadCalendario PrivacidadCalendario { get; set; } = PrivacidadCalendario.TipoEIniciales;

    // Seguridad y datos
    public bool VerificacionDosPasos { get; set; }
    public int CierreInactividadMin { get; set; } = 15;
    public int ConservacionFichasAnios { get; set; } = 15;
    public FrecuenciaRespaldo Respaldo { get; set; } = FrecuenciaRespaldo.Diario;
}
