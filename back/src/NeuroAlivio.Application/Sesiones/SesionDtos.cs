namespace NeuroAlivio.Application.Sesiones;

public sealed record SignosVitalesDto(int? PaSistolica, int? PaDiastolica, int? Fc, int? Spo2, int? Borg);
public sealed record EjercicioSesionDto(Guid EjercicioId, string? DosisIndicada, string Logrado);

public sealed record RegistrarSesionDto(
    Guid Id, Guid PacienteId, Guid PlanId, int Semana, int NumeroSesion, DateTimeOffset Fecha, string Dosificacion,
    SignosVitalesDto SignosPre, SignosVitalesDto? SignosPost, int? EvaBasal, int? EvaPost,
    List<string>? BanderasRojas, string Estado, string? Observaciones, string? IndicacionesDomicilio,
    List<EjercicioSesionDto>? Ejercicios);

public sealed record SesionResumenDto(Guid Id, Guid PacienteId, int Semana, int NumeroSesion, DateTimeOffset Fecha, string Estado, decimal PorcentajeLogrado);

public interface ISesionAppService
{
    /// <summary>Idempotente por Id: reenviar una sesión ya registrada (cola offline) devuelve la existente.</summary>
    Task<SesionResumenDto> RegistrarAsync(RegistrarSesionDto dto, CancellationToken ct = default);
}
