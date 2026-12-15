using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Pacientes;

namespace NeuroAlivio.Api.Controllers;

/// <summary>Datos clínicos: Recepción no tiene acceso.</summary>
[ApiController, Route("api/pacientes"), Authorize(Roles = Roles.Clinicos)]
public class PacientesController(IPacienteAppService servicio) : ControllerBase
{
    [HttpGet]
    public Task<PaginaDto<PacienteListadoDto>> Listar(
        [FromQuery] int pagina = 1, [FromQuery] int tamanoPagina = 20, [FromQuery] string? busqueda = null, CancellationToken ct = default)
        => servicio.ListarAsync(new ListarPacientesConsulta(pagina, tamanoPagina, busqueda), ct);
}
