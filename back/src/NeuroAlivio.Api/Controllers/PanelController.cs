using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Panel;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/panel"), Authorize(Roles = Roles.Clinicos)]
public class PanelController(IPanelService servicio) : ControllerBase
{
    [HttpGet]
    public Task<PanelDto> Obtener(CancellationToken ct) => servicio.ObtenerAsync(ct);
}
