namespace NeuroAlivio.Application.Panel;

public sealed record PanelResumenDto(
    int SesionesHoy, string? ProximaSesionHora, int PacientesEnPrograma, int ConRiesgoCaidas,
    decimal? AdherenciaPromedio4Semanas, int AlertasActivas);

public sealed record PanelAgendaDto(Guid CitaId, Guid? PacienteId, string Hora, string PacienteNombre, string Tipo, string Detalle);

/// <summary>Severidad: «alta» (naranja) o «info» (verde).</summary>
public sealed record PanelAlertaDto(Guid PacienteId, string Titulo, string Detalle, string Severidad);

public sealed record PanelPacienteDto(
    Guid Id, string Nombre, string Iniciales, int Edad, string? Diagnostico, string Programa, int Semana, int DuracionCiclo,
    decimal? Adherencia, int? SppbInicial, int? SppbActual, DateOnly? UltimaSesion);

public sealed record PanelDto(
    DateOnly Fecha, PanelResumenDto Resumen, IReadOnlyList<PanelAgendaDto> AgendaHoy,
    IReadOnlyList<PanelAlertaDto> Alertas, IReadOnlyList<PanelPacienteDto> Pacientes);

public interface IPanelService
{
    Task<PanelDto> ObtenerAsync(CancellationToken ct = default);
}
