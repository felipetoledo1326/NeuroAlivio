using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Agenda;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/agenda")]
public class AgendaController(IAgendaIcalService ical) : ControllerBase
{
    /// <summary>Feed iCal para suscribir el calendario del teléfono. Autenticado por token en la URL; sin datos clínicos.</summary>
    [HttpGet("ical/{token}"), AllowAnonymous]
    public async Task<IActionResult> Ical(string token, CancellationToken ct)
    {
        var contenido = await ical.GenerarAsync(token, ct);
        return contenido is null ? NotFound() : Content(contenido, "text/calendar; charset=utf-8");
    }
}
