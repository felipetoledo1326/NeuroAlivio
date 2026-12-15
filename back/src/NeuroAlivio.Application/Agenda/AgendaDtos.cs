namespace NeuroAlivio.Application.Agenda;

public sealed record CitaDto(
    Guid Id, Guid? PacienteId, string Tipo, DateTimeOffset Inicio, DateTimeOffset Fin, string Confirmacion,
    bool RecordatorioWhatsApp, bool AvisarCuidador, bool RepetirSemanalmenteHastaFinCiclo, bool SincronizarCalendario);

/// <summary>Cita para la grilla de agenda. Programa y semana solo se informan a roles con acceso clínico.</summary>
public sealed record CitaAgendaDto(
    Guid Id, Guid? PacienteId, string? PacienteNombre, string? Iniciales, string Tipo, DateTimeOffset Inicio, DateTimeOffset Fin,
    string Confirmacion, bool RecordatorioWhatsApp, bool AvisarCuidador, bool Repite, bool SincronizarCalendario,
    string? Programa, int? Semana, int? DuracionCiclo);

/// <summary>Paciente mínimo para elegir en la agenda: sin datos clínicos (Recepción puede usarlo).</summary>
public sealed record PacienteAgendaDto(Guid Id, string Nombre, string Iniciales);

public sealed record CambiarConfirmacionDto(string Estado);

public interface IAgendaAppService
{
    Task<IReadOnlyList<CitaDto>> ObtenerDelDiaAsync(DateOnly fecha, CancellationToken ct = default);
    /// <summary>Siete días desde <paramref name="desde"/> (hora de Santiago).</summary>
    Task<IReadOnlyList<CitaAgendaDto>> ObtenerSemanaAsync(DateOnly desde, CancellationToken ct = default);
    /// <summary>
    /// Crea la cita; con repetición semanal crea además las del resto del ciclo. Falla si alguna se solapa con otra
    /// cita no cancelada. Devuelve la primera.
    /// </summary>
    /// <summary>Hasta 50 pacientes por nombre. Un Kinesiólogo solo ve los suyos; Recepción ve todos, sin datos clínicos.</summary>
    Task<IReadOnlyList<PacienteAgendaDto>> BuscarPacientesAsync(string? busqueda, CancellationToken ct = default);
    Task<CitaDto> CrearAsync(CitaDto cita, CancellationToken ct = default);
    Task<CitaDto?> CambiarConfirmacionAsync(Guid id, string estado, CancellationToken ct = default);
}

public interface IIcalTokenService
{
    Task<string> ObtenerOCrearAsync(string usuarioId, CancellationToken ct = default);
    Task<string> RotarAsync(string usuarioId, CancellationToken ct = default);
}
