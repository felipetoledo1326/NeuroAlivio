using System.Text;
using Microsoft.EntityFrameworkCore;
using NeuroAlivio.Infrastructure.Persistence;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Infrastructure.Ical;

/// <summary>
/// Feed .ics para suscribir el calendario del teléfono. Token personal por usuario (ApplicationUser.IcalToken).
/// Solo incluye tipo de cita e iniciales del paciente.
/// </summary>
public sealed class AgendaIcalService(ICitaRepository citas, NeuroAlivioDbContext db, IReloj reloj) : IAgendaIcalService
{
    public async Task<string?> GenerarAsync(string token, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(token) || token.Length < 16) return null;
        if (!await db.Users.AnyAsync(u => u.IcalToken == token, ct)) return null;

        var ahora = reloj.Ahora;
        var lista = await citas.ListarPorRangoAsync(ahora.AddDays(-30), ahora.AddDays(180), ct);
        var sb = new StringBuilder();
        sb.Append("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//NeuroAlivio//Agenda//ES\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:NeuroAlivio\r\n");
        foreach (var c in lista.Where(c => c.SincronizarCalendario && c.Confirmacion != EstadoConfirmacion.Cancelada))
        {
            sb.Append("BEGIN:VEVENT\r\n");
            sb.Append($"UID:{c.Id}@neuroalivio\r\n");
            sb.Append($"DTSTAMP:{Fecha(ahora)}\r\nDTSTART:{Fecha(c.Inicio)}\r\nDTEND:{Fecha(c.Fin)}\r\n");
            sb.Append($"SUMMARY:{Escapar(Resumen(c))}\r\nEND:VEVENT\r\n");
        }
        sb.Append("END:VCALENDAR\r\n");
        return sb.ToString();
    }

    private static string Resumen(Cita c)
    {
        var tipo = c.Tipo switch
        {
            TipoCita.SesionSupervisada => "Sesión",
            TipoCita.Reevaluacion => "Reevaluación",
            TipoCita.EvaluacionIngreso => "Evaluación ingreso",
            _ => "Bloqueo"
        };
        return c.Paciente is null ? tipo : $"{tipo} - {Iniciales.De(c.Paciente.NombreCompleto)}";
    }

    private static string Fecha(DateTimeOffset d) => d.UtcDateTime.ToString("yyyyMMdd'T'HHmmss'Z'");
    private static string Escapar(string s) => s.Replace("\\", "\\\\").Replace(";", "\\;").Replace(",", "\\,");
}
