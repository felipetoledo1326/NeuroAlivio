using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Infrastructure.Identity;

public sealed class AuthService(UserManager<ApplicationUser> users, IOptions<JwtOptions> opciones, IReloj reloj) : IAuthService
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user is null) return null;
        if (await users.IsLockedOutAsync(user)) return null;
        if (!await users.CheckPasswordAsync(user, request.Password))
        {
            await users.AccessFailedAsync(user);
            return null;
        }
        await users.ResetAccessFailedCountAsync(user);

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
        return new LoginResponse(new JwtSecurityTokenHandler().WriteToken(jwt), expira, user.NombreCompleto, roles.Contains(Roles.Administrador) ? Roles.Administrador : roles.FirstOrDefault() ?? "", roles);
    }
}
