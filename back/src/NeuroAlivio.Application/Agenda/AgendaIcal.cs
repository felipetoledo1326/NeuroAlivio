namespace NeuroAlivio.Application.Agenda;

/// <summary>Genera el .ics de la agenda. Solo expone tipo de cita e iniciales del paciente; nunca datos clínicos.</summary>
public interface IAgendaIcalService
{
    /// <returns>El contenido .ics, o null si el token no es válido.</returns>
    Task<string?> GenerarAsync(string token, CancellationToken ct = default);
}

public static class Iniciales
{
    public static string De(string? nombreCompleto) =>
        string.Concat((nombreCompleto ?? "")
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Select(p => char.ToUpperInvariant(p[0]) + "."));
}
