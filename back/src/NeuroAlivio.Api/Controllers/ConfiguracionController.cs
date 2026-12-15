using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Configuracion;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/configuracion"), Authorize]
public class ConfiguracionController(IConfiguracionService servicio) : ControllerBase
{
    [HttpGet]
    public Task<ConfiguracionDto> Obtener(CancellationToken ct) => servicio.ObtenerAsync(ct);

    [HttpPut, Authorize(Roles = Roles.Administrador)]
    public Task<ConfiguracionDto> Actualizar(ConfiguracionDto dto, CancellationToken ct) => servicio.ActualizarAsync(dto, ct);

    [HttpPut("umbrales/{clave}"), Authorize(Roles = Roles.Administrador)]
    public async Task<ActionResult<UmbralDto>> ActualizarUmbral(string clave, ActualizarUmbralDto dto, CancellationToken ct) =>
        await servicio.ActualizarUmbralAsync(clave, dto.Valor, ct) is { } u ? u : NotFound();
}
