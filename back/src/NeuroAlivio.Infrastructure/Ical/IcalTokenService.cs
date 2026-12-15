using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Infrastructure.Persistence;

namespace NeuroAlivio.Infrastructure.Ical;

/// <summary>Token de suscripción iCal único por usuario. Se puede rotar para revocar el anterior.</summary>
public sealed class IcalTokenService(NeuroAlivioDbContext db) : IIcalTokenService
{
    public async Task<string> ObtenerOCrearAsync(string usuarioId, CancellationToken ct = default)
    {
        var user = await db.Users.FirstAsync(u => u.Id == Guid.Parse(usuarioId), ct);
        if (!string.IsNullOrEmpty(user.IcalToken)) return user.IcalToken;
        return await AsignarAsync(user, ct);
    }

    public async Task<string> RotarAsync(string usuarioId, CancellationToken ct = default)
    {
        var user = await db.Users.FirstAsync(u => u.Id == Guid.Parse(usuarioId), ct);
        return await AsignarAsync(user, ct);
    }

    private async Task<string> AsignarAsync(Identity.ApplicationUser user, CancellationToken ct)
    {
        user.IcalToken = Base64Url(RandomNumberGenerator.GetBytes(24));
        await db.SaveChangesAsync(ct);
        return user.IcalToken;
    }

    private static string Base64Url(byte[] b) => Convert.ToBase64String(b).Replace('+', '-').Replace('/', '_').TrimEnd('=');
}
