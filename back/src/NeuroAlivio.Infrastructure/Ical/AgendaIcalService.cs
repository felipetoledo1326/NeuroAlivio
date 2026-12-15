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
/// Qué se muestra lo decide Configuración → Privacidad en el calendario (por defecto tipo de cita e iniciales; nunca datos clínicos).
/// Si la sincronización está desactivada, el feed sale vacío.
/// </summary>
public sealed class AgendaIcalService(ICitaRepository citas, NeuroAlivioDbContext db, IReloj reloj, IConfiguracionRepository configuracion) : IAgendaIcalService
{
    public async Task<string?> GenerarAsync(string token, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(token) || token.Length < 16) return null;
        if (!await db.Users.AnyAsync(u => u.IcalToken == token, ct)) return null;

        var cfg = await configuracion.ObtenerAsync(ct);
        var ahora = reloj.Ahora;
        var lista = await citas.ListarPorRangoAsync(ahora.AddDays(-30), ahora.AddDays(180), ct);
        var sb = new StringBuilder();
        sb.Append("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//NeuroAlivio//Agenda//ES\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:NeuroAlivio\r\n");
        foreach (var c in lista.Where(c => cfg.SincronizarCalendario && c.SincronizarCalendario && c.Confirmacion != EstadoConfirmacion.Cancelada))
        {
            sb.Append("BEGIN:VEVENT\r\n");
            sb.Append($"UID:{c.Id}@neuroalivio\r\n");
            sb.Append($"DTSTAMP:{Fecha(ahora)}\r\nDTSTART:{Fecha(c.Inicio)}\r\nDTEND:{Fecha(c.Fin)}\r\n");
            sb.Append($"SUMMARY:{Escapar(Resumen(c, cfg.PrivacidadCalendario))}\r\nEND:VEVENT\r\n");
        }
        sb.Append("END:VCALENDAR\r\n");
        return sb.ToString();
    }

    private static string Resumen(Cita c, PrivacidadCalendario privacidad)
    {
        if (privacidad == PrivacidadCalendario.SoloAtencion) return c.Tipo == TipoCita.Bloqueo ? "Bloqueo" : "Atención";
        var tipo = c.Tipo switch
        {
            TipoCita.SesionSupervisada => "Sesión",
            TipoCita.Reevaluacion => "Reevaluación",
            TipoCita.EvaluacionIngreso => "Evaluación ingreso",
            _ => "Bloqueo"
        };
        if (c.Paciente is null) return tipo;
        var quien = privacidad == PrivacidadCalendario.NombreCompleto ? c.Paciente.NombreCompleto : Iniciales.De(c.Paciente.NombreCompleto);
        return $"{tipo} - {quien}";
    }

    private static string Fecha(DateTimeOffset d) => d.UtcDateTime.ToString("yyyyMMdd'T'HHmmss'Z'");
    private static string Escapar(string s) => s.Replace("\\", "\\\\").Replace(";", "\\;").Replace(",", "\\,");
}
