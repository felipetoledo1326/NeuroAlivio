using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/agenda")]
public class AgendaController(IAgendaAppService agenda, IAgendaIcalService ical, IIcalTokenService tokens, IReloj reloj) : ControllerBase
{
    /// <summary>Citas del día (por defecto hoy, hora de Santiago). Recepción puede verla: no incluye datos clínicos.</summary>
    [HttpGet, Authorize]
    public Task<IReadOnlyList<CitaDto>> ObtenerDelDia([FromQuery] DateOnly? fecha, CancellationToken ct) =>
        agenda.ObtenerDelDiaAsync(fecha ?? DateOnly.FromDateTime(reloj.Ahora.DateTime), ct);

    /// <summary>Siete días desde la fecha indicada (por defecto, el lunes de esta semana).</summary>
    [HttpGet("semana"), Authorize]
    public Task<IReadOnlyList<CitaAgendaDto>> ObtenerSemana([FromQuery] DateOnly? desde, CancellationToken ct)
    {
        var hoy = DateOnly.FromDateTime(reloj.Ahora.DateTime);
        var lunes = hoy.AddDays(-(((int)hoy.DayOfWeek + 6) % 7));
        return agenda.ObtenerSemanaAsync(desde ?? lunes, ct);
    }

    /// <summary>Pacientes para elegir al agendar. Accesible a Recepción: solo id, nombre e iniciales.</summary>
    [HttpGet("pacientes"), Authorize]
    public Task<IReadOnlyList<PacienteAgendaDto>> BuscarPacientes([FromQuery] string? busqueda, CancellationToken ct) =>
        agenda.BuscarPacientesAsync(busqueda, ct);

    [HttpPut("{id:guid}/confirmacion"), Authorize]
    public async Task<ActionResult<CitaDto>> CambiarConfirmacion(Guid id, CambiarConfirmacionDto dto, CancellationToken ct) =>
        await agenda.CambiarConfirmacionAsync(id, dto.Estado, ct) is { } c ? c : NotFound();

    [HttpPost, Authorize(Roles = $"{Roles.Administrador},{Roles.Kinesiologo},{Roles.Recepcion}")]
    public async Task<ActionResult<CitaDto>> Crear(CitaDto cita, CancellationToken ct)
    {
        var creada = await agenda.CrearAsync(cita, ct);
        return CreatedAtAction(nameof(ObtenerDelDia), new { fecha = DateOnly.FromDateTime(ZonaHoraria.ALocal(creada.Inicio).DateTime) }, creada);
    }

    /// <summary>URL personal de suscripción iCal del usuario conectado.</summary>
    [HttpGet("ical-token"), Authorize]
    public async Task<IcalUrlDto> ObtenerUrlIcal(CancellationToken ct) => await ConstruirUrl(await tokens.ObtenerOCrearAsync(UsuarioId(), ct));

    /// <summary>Genera un token nuevo; la URL anterior deja de funcionar.</summary>
    [HttpPost("ical-token/rotar"), Authorize]
    public async Task<IcalUrlDto> RotarUrlIcal(CancellationToken ct) => await ConstruirUrl(await tokens.RotarAsync(UsuarioId(), ct));

    /// <summary>Feed iCal para el calendario del teléfono. Autenticado por el token personal de la URL; sin datos clínicos.</summary>
    [HttpGet("ical/{token}"), AllowAnonymous]
    public async Task<IActionResult> Ical(string token, CancellationToken ct)
    {
        var contenido = await ical.GenerarAsync(token, ct);
        return contenido is null ? NotFound() : Content(contenido, "text/calendar; charset=utf-8");
    }

    private string UsuarioId() => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub")
        ?? throw new UnauthorizedAccessException();

    private Task<IcalUrlDto> ConstruirUrl(string token) =>
        Task.FromResult(new IcalUrlDto($"{Request.Scheme}://{Request.Host}/api/agenda/ical/{token}"));
}

public sealed record IcalUrlDto(string Url);
