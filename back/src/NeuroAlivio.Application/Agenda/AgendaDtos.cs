namespace NeuroAlivio.Application.Agenda;

public sealed record CitaDto(
    Guid Id, Guid? PacienteId, string Tipo, DateTimeOffset Inicio, DateTimeOffset Fin, string Confirmacion,
    bool RecordatorioWhatsApp, bool AvisarCuidador, bool RepetirSemanalmenteHastaFinCiclo, bool SincronizarCalendario);

public interface IAgendaAppService
{
    Task<IReadOnlyList<CitaDto>> ObtenerDelDiaAsync(DateOnly fecha, CancellationToken ct = default);
    /// <summary>Crea la cita; si se pide repetición semanal, crea además las del resto del ciclo. Devuelve la primera.</summary>
    Task<CitaDto> CrearAsync(CitaDto cita, CancellationToken ct = default);
}

public interface IIcalTokenService
{
    Task<string> ObtenerOCrearAsync(string usuarioId, CancellationToken ct = default);
    Task<string> RotarAsync(string usuarioId, CancellationToken ct = default);
}
