using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Sesiones;

namespace NeuroAlivio.Api.Controllers;

/// <summary>Datos clínicos: Recepción no tiene acceso.</summary>
[ApiController, Route("api/sesiones"), Authorize(Roles = Roles.Clinicos)]
public class SesionesController(ISesionAppService servicio) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<SesionResumenDto>> Registrar(RegistrarSesionDto dto, CancellationToken ct) =>
        Ok(await servicio.RegistrarAsync(dto, ct));
}
