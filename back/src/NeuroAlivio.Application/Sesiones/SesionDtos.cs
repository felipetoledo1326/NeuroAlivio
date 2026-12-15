using NeuroAlivio.Application.Pacientes;

namespace NeuroAlivio.Application.Sesiones;

public sealed record SignosVitalesDto(int? PaSistolica, int? PaDiastolica, int? Fc, int? Spo2, int? Borg);
public sealed record EjercicioSesionDto(Guid EjercicioId, string? DosisIndicada, string Logrado);

public sealed record RegistrarSesionDto(
    Guid Id, Guid PacienteId, Guid PlanId, int Semana, int NumeroSesion, DateTimeOffset Fecha, string Dosificacion,
    SignosVitalesDto SignosPre, SignosVitalesDto? SignosPost, int? EvaBasal, int? EvaPost,
    List<string>? BanderasRojas, string Estado, string? Observaciones, string? IndicacionesDomicilio,
    List<EjercicioSesionDto>? Ejercicios, bool? AvanzaSemana = null);

public sealed record SesionResumenDto(
    Guid Id, Guid PacienteId, int Semana, int NumeroSesion, DateTimeOffset Fecha, string Estado, decimal PorcentajeLogrado,
    int SemanaActualDelPlan);

// --- Preparación de la pantalla «Registrar sesión» ---

public sealed record EjercicioPlanDto(
    Guid Id, string Nombre, int? PaginaReferencia, string? Ejecucion, string? DosisMantener, string? DosisAvanzar);

public sealed record BloquePlanDto(string Bloque, string Titulo, string Nota, IReadOnlyList<EjercicioPlanDto> Ejercicios);

public sealed record SemanaAnteriorDto(int Semana, decimal Logro, int? EvaBasal, int? EvaPost, string? Observaciones);

public sealed record SesionPreparacionDto(
    Guid PacienteId, string PacienteNombre, int Edad, string? Diagnosticos, string AyudaTecnica,
    Guid PlanId, string Programa, bool ComponenteE, int Semana, int NumeroSesion,
    string DosificacionSugerida, string MotivoSugerencia, SemanaAnteriorDto? SemanaAnterior,
    IReadOnlyList<string> Alertas, IReadOnlyList<BloquePlanDto> Bloques, UmbralesSesionDto Umbrales);

public sealed record UmbralesSesionDto(int PaSistolica, int PaDiastolica, int EvaMaxima);

public interface ISesionAppService
{
    /// <summary>Idempotente por Id: reenviar una sesión ya registrada (cola offline) devuelve la existente.</summary>
    Task<SesionResumenDto> RegistrarAsync(RegistrarSesionDto dto, CancellationToken ct = default);
    /// <returns>null si el paciente no existe, no es accesible o no tiene plan.</returns>
    Task<SesionPreparacionDto?> PrepararAsync(Guid pacienteId, CancellationToken ct = default);
}
