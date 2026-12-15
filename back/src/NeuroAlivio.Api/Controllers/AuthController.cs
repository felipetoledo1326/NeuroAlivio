using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("login"), AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request, CancellationToken ct)
    {
        var r = await auth.LoginAsync(request, ct);
        return r is null ? Unauthorized(new ProblemDetails { Status = 401, Title = "Credenciales inválidas" }) : r;
    }

    /// <summary>Paso 1 de la activación: clave y URI para configurar la app autenticadora (requiere correo y contraseña).</summary>
    [HttpPost("2fa/preparar"), AllowAnonymous]
    public async Task<ActionResult<Configuracion2FaDto>> Preparar2Fa(Preparar2FaRequest request, CancellationToken ct) =>
        await auth.Preparar2FaAsync(request, ct) is { } r ? r : Unauthorized(new ProblemDetails { Status = 401, Title = "Credenciales inválidas" });

    /// <summary>Paso 2: confirma con el primer código, activa la verificación, inicia sesión y entrega códigos de recuperación.</summary>
    [HttpPost("2fa/activar"), AllowAnonymous]
    public async Task<ActionResult<Activar2FaResponse>> Activar2Fa(Activar2FaRequest request, CancellationToken ct) =>
        await auth.Activar2FaAsync(request, ct) is { } r ? r : Unauthorized(new ProblemDetails { Status = 401, Title = "Credenciales o código inválidos" });
}
