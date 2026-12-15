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
}
