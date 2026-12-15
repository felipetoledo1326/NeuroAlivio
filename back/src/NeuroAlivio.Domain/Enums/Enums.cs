namespace NeuroAlivio.Domain.Enums;

public enum Sexo { Femenino = 1, Masculino = 2, Otro = 3 }
public enum AyudaTecnica { Ninguna = 0, Baston = 1, Andador = 2, SillaRuedas = 3 }
public enum EstadoPaciente { EnTratamiento = 1, Alta = 2, EnEspera = 3 }
public enum TipoEvaluacion { Ingreso = 1, Intermedia = 2, Final = 3 }
public enum ProgramaVivifrail { A = 1, B = 2, C1 = 3, C2 = 4, D = 5 }
public enum BloqueEjercicio { Isometrico = 1, Fuerza = 2, Cardiovascular = 3, Equilibrio = 4, Flexibilidad = 5 }
public enum Dosificacion { Mantener = 1, Avanzar = 2 }
public enum BanderaRoja
{
    DolorToracico = 1, Disnea = 2, Palpitaciones = 3, Mareo = 4, PalidezSudoracion = 5, Nauseas = 6, DolorPatelar = 7, PresionAlta = 8
}
public enum EstadoSesion { Borrador = 1, Completada = 2, Suspendida = 3 }
public enum EstadoLogro { NoRealizado = 0, Parcial = 1, Completo = 2 }
public enum TipoCita { SesionSupervisada = 1, Reevaluacion = 2, EvaluacionIngreso = 3, Bloqueo = 4 }
public enum EstadoConfirmacion { Pendiente = 1, Confirmada = 2, Cancelada = 3, Asistio = 4, NoAsistio = 5 }
public enum AccionAcceso { Lectura = 1, Creacion = 2, Modificacion = 3, Eliminacion = 4 }
public enum ModalidadAtencion { ConsultaYDomicilio = 1, SoloConsulta = 2, SoloDomicilio = 3 }
public enum PlanReevaluacion { InicioSemana6Semana12 = 1, InicioSemana12 = 2 }
public enum AccionBajaAdherencia { SugerirMantener = 1, SoloAvisar = 2 }
public enum ProveedorCalendario { Google = 1, ICloud = 2, Outlook = 3 }
public enum PrivacidadCalendario { TipoEIniciales = 1, SoloAtencion = 2, NombreCompleto = 3 }
public enum FrecuenciaRespaldo { Diario = 1, Semanal = 2 }
