using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Infrastructure.Identity;

namespace NeuroAlivio.Infrastructure.Persistence.Seed;

/// <summary>Crea roles y el usuario administrador. Credenciales solo desde User Secrets (Seed:AdminEmail, Seed:AdminPassword).</summary>
public sealed class DbInitializer(
    NeuroAlivioDbContext db, RoleManager<IdentityRole<Guid>> roles, UserManager<ApplicationUser> users,
    IConfiguration config, ILogger<DbInitializer> log)
{
    public async Task EjecutarAsync(CancellationToken ct = default)
    {
        if (!await db.Database.CanConnectAsync(ct)) { log.LogWarning("Seed omitido: no hay conexión a la base."); return; }
        if ((await db.Database.GetPendingMigrationsAsync(ct)).Any()) { log.LogWarning("Seed omitido: hay migraciones pendientes (dotnet ef database update)."); return; }

        foreach (var r in Roles.Todos)
            if (!await roles.RoleExistsAsync(r)) await roles.CreateAsync(new IdentityRole<Guid>(r));

        var email = config["Seed:AdminEmail"]; var pass = config["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(pass))
        { log.LogWarning("Administrador no creado: faltan Seed:AdminEmail / Seed:AdminPassword en User Secrets."); return; }
        if (await users.FindByEmailAsync(email) is not null) return;

        var admin = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true, NombreCompleto = "Belén Ignacia Campos Cáceres" };
        var res = await users.CreateAsync(admin, pass);
        if (!res.Succeeded) { log.LogError("No se pudo crear el administrador: {Errores}", string.Join("; ", res.Errors.Select(e => e.Description))); return; }
        await users.AddToRolesAsync(admin, [Roles.Administrador, Roles.Kinesiologo]);
        log.LogInformation("Usuario administrador creado.");
    }
}
