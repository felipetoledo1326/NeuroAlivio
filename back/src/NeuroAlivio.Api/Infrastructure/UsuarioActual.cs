using System.Security.Claims;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Common;

namespace NeuroAlivio.Api.Infrastructure;

public sealed class UsuarioActual(IHttpContextAccessor accessor) : IUsuarioActual
{
    private ClaimsPrincipal? User => accessor.HttpContext?.User;
    public string? Id => User?.FindFirstValue(ClaimTypes.NameIdentifier) ?? User?.FindFirstValue("sub");
    public string? Nombre => User?.FindFirstValue(ClaimTypes.Name);
    public string? Ip => accessor.HttpContext?.Connection.RemoteIpAddress?.ToString();
    public bool EsAdministrador => User?.IsInRole(Roles.Administrador) == true;
    public bool TieneAccesoClinico => EsAdministrador || User?.IsInRole(Roles.Kinesiologo) == true;
}
