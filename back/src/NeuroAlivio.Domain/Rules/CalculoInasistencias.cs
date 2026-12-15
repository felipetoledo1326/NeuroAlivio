using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Rules;

/// <summary>
/// Inasistencias seguidas de un paciente: citas pasadas marcadas «No asistió» consecutivas, contando desde la más reciente
/// hasta la primera «Asistió». Las canceladas, los bloqueos y las citas aún sin marcar no cuentan ni cortan la racha.
/// </summary>
public static class CalculoInasistencias
{
    public static int Seguidas(IEnumerable<Cita> citasPasadas)
    {
        var seguidas = 0;
        foreach (var c in citasPasadas.Where(c => c.Tipo != TipoCita.Bloqueo
                     && c.Confirmacion is EstadoConfirmacion.Asistio or EstadoConfirmacion.NoAsistio)
                     .OrderByDescending(c => c.Inicio))
        {
            if (c.Confirmacion == EstadoConfirmacion.Asistio) break;
            seguidas++;
        }
        return seguidas;
    }
}
