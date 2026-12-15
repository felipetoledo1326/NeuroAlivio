namespace NeuroAlivio.Application.Reportes;

public sealed record ParInicialActualDto<T>(T? Inicial, T? Actual) where T : struct;
public sealed record PuntoTugDto(DateOnly Fecha, string Tipo, decimal Segundos);
public sealed record PuntoSemanaDto(int Semana, decimal Logro);
public sealed record PuntoEvaDto(int NumeroSesion, int Eva);
public sealed record LogroBloqueDto(string Bloque, decimal Logro);

/// <summary>Una fila de la tabla «Pacientes en programa» de Reportes.</summary>
public sealed record CohorteFilaDto(
    Guid PacienteId, string Nombre, string Programa, int Semana, int SesionesRealizadas, int SesionesProgramadas,
    decimal? Adherencia, int? SppbInicial, int? SppbActual, decimal? TugInicial, decimal? TugActual, string Estado);

public sealed record ReportePacienteDto(
    Guid PacienteId, string Nombre, int Edad, string? Diagnostico, string Programa, bool ComponenteE, int Semana, int DuracionCiclo,
    string Periodo, int SesionesRealizadas, int SesionesProgramadas,
    ParInicialActualDto<int> Sppb, ParInicialActualDto<decimal> VelocidadMarchaMs, ParInicialActualDto<int> SitToStand,
    IReadOnlyList<PuntoTugDto> Tug, IReadOnlyList<PuntoSemanaDto> AdherenciaSemanal, IReadOnlyList<PuntoEvaDto> EvaPorSesion,
    IReadOnlyList<LogroBloqueDto> LogroPorBloque, decimal MetaAdherencia, decimal UmbralVelocidadMarcha, decimal UmbralTug);

public interface IReporteService
{
    Task<IReadOnlyList<CohorteFilaDto>> CohorteAsync(CancellationToken ct = default);
    /// <param name="periodo">«mes» (últimos 30 días) o «todo».</param>
    Task<ReportePacienteDto?> PorPacienteAsync(Guid pacienteId, string periodo, CancellationToken ct = default);
}
