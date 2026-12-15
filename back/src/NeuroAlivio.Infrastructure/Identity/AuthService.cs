using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Infrastructure.Identity;

public sealed class AuthService(
    UserManager<ApplicationUser> users, IOptions<JwtOptions> opciones, IReloj reloj, IConfiguracionRepository configuracion) : IAuthService
{
    private const string Emisor = "NeuroAlivio";

    public async Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await ValidarCredencialesAsync(request.Email, request.Password);
        if (user is null) return null;

        if ((await configuracion.ObtenerAsync(ct)).VerificacionDosPasos)
        {
            // Sin configurar la app autenticadora no se entrega token: primero hay que activarla (Preparar/Activar).
            if (!user.TwoFactorEnabled) return LoginResponse.Incompleto(requiereCodigo: false, requiereConfiguracion: true);
            if (string.IsNullOrWhiteSpace(request.Codigo)) return LoginResponse.Incompleto(requiereCodigo: true, requiereConfiguracion: false);
            if (!await CodigoValidoAsync(user, request.Codigo))
            {
                await users.AccessFailedAsync(user);   // los códigos erróneos cuentan para el bloqueo de la cuenta
                return null;
            }
        }
        await users.ResetAccessFailedCountAsync(user);
        return await EmitirAsync(user);
    }

    public async Task<Configuracion2FaDto?> Preparar2FaAsync(Preparar2FaRequest request, CancellationToken ct = default)
    {
        var user = await ValidarCredencialesAsync(request.Email, request.Password);
        if (user is null || user.TwoFactorEnabled) return null;   // ya configurada: no se puede reemplazar sin sesión
        await users.ResetAuthenticatorKeyAsync(user);
        var clave = (await users.GetAuthenticatorKeyAsync(user))!;
        var uri = $"otpauth://totp/{Uri.EscapeDataString(Emisor)}:{Uri.EscapeDataString(user.Email!)}?secret={clave}&issuer={Uri.EscapeDataString(Emisor)}&digits=6";
        return new Configuracion2FaDto(clave, uri);
    }

    public async Task<Activar2FaResponse?> Activar2FaAsync(Activar2FaRequest request, CancellationToken ct = default)
    {
        var user = await ValidarCredencialesAsync(request.Email, request.Password);
        if (user is null || user.TwoFactorEnabled) return null;
        var ok = await users.VerifyTwoFactorTokenAsync(user, TokenOptions.DefaultAuthenticatorProvider, Limpiar(request.Codigo));
        if (!ok)
        {
            await users.AccessFailedAsync(user);
            return null;
        }
        await users.SetTwoFactorEnabledAsync(user, true);
        var codigos = await users.GenerateNewTwoFactorRecoveryCodesAsync(user, 8) ?? [];
        await users.ResetAccessFailedCountAsync(user);
        return new Activar2FaResponse(await EmitirAsync(user), codigos.ToList());
    }

    private async Task<ApplicationUser?> ValidarCredencialesAsync(string email, string password)
    {
        var user = await users.FindByEmailAsync(email);
        if (user is null || await users.IsLockedOutAsync(user)) return null;
        if (await users.CheckPasswordAsync(user, password)) return user;
        await users.AccessFailedAsync(user);
        return null;
    }

    private async Task<bool> CodigoValidoAsync(ApplicationUser user, string codigo)
    {
        var limpio = Limpiar(codigo);
        if (await users.VerifyTwoFactorTokenAsync(user, TokenOptions.DefaultAuthenticatorProvider, limpio)) return true;
        return (await users.RedeemTwoFactorRecoveryCodeAsync(user, codigo.Trim())).Succeeded;   // código de recuperación (un solo uso)
    }

    private static string Limpiar(string codigo) => codigo.Replace(" ", "").Replace("-", "");

    private async Task<LoginResponse> EmitirAsync(ApplicationUser user)
    {
        var roles = (await users.GetRolesAsync(user)).ToList();
        var o = opciones.Value;
        var expira = reloj.Ahora.AddMinutes(o.ExpiraMinutos);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email ?? ""),
            new(ClaimTypes.Name, user.NombreCompleto),
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(o.Key)), SecurityAlgorithms.HmacSha256);
        var jwt = new JwtSecurityToken(o.Issuer, o.Audience, claims, expires: expira.UtcDateTime, signingCredentials: creds);
        return new LoginResponse(new JwtSecurityTokenHandler().WriteToken(jwt), expira, user.NombreCompleto,
            roles.Contains(Roles.Administrador) ? Roles.Administrador : roles.FirstOrDefault() ?? "", roles);
    }
}
