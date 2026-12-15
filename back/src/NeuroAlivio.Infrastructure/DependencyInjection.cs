using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Infrastructure.Ical;
using NeuroAlivio.Infrastructure.Identity;
using NeuroAlivio.Infrastructure.Persistence;
using NeuroAlivio.Infrastructure.Persistence.Interceptors;
using NeuroAlivio.Infrastructure.Persistence.Seed;
using NeuroAlivio.Infrastructure.Repositories;

namespace NeuroAlivio.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        services.AddSingleton<IReloj, RelojSistema>();
        services.AddScoped<AuditoriaInterceptor>();
        // Database:Provider = SqlServer (por defecto, desarrollo local) | Postgres (Supabase en producción).
        var postgres = string.Equals(config["Database:Provider"], "Postgres", StringComparison.OrdinalIgnoreCase);
        var cadena = config.GetConnectionString("Default")
            ?? throw new InvalidOperationException("Falta ConnectionStrings:Default (User Secrets o variable de entorno).");
        services.AddDbContext<NeuroAlivioDbContext>((sp, opt) =>
        {
            if (postgres)
                // Las migraciones de PostgreSQL viven en su propio ensamblado: no se mezclan con las de SQL Server.
                opt.UseNpgsql(ConexionPostgres.Normalizar(cadena), o => o.MigrationsAssembly("NeuroAlivio.Migrations.Postgres"));
            else
                opt.UseSqlServer(cadena);
            opt.AddInterceptors(sp.GetRequiredService<AuditoriaInterceptor>());
        });
        services.AddScoped<IUnidadDeTrabajo>(sp => sp.GetRequiredService<NeuroAlivioDbContext>());

        services.AddIdentityCore<ApplicationUser>(o =>
            {
                o.Password.RequiredLength = 10;
                o.Lockout.MaxFailedAccessAttempts = 5;
                o.User.RequireUniqueEmail = true;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<NeuroAlivioDbContext>()
            .AddTokenProvider<AuthenticatorTokenProvider<ApplicationUser>>(TokenOptions.DefaultAuthenticatorProvider);   // TOTP para la verificación en dos pasos

        services.Configure<Identity.JwtOptions>(config.GetSection(Identity.JwtOptions.Seccion));
        services.AddScoped<IAuthService, AuthService>();

        services.AddScoped<IPacienteRepository, PacienteRepository>();
        services.AddScoped<ISesionRepository, SesionRepository>();
        services.AddScoped<ICitaRepository, CitaRepository>();
        services.AddScoped<IUmbralAlertaRepository, UmbralAlertaRepository>();
        services.AddScoped<IAgendaIcalService, AgendaIcalService>();

        services.Configure<Respaldo.RespaldoOptions>(config.GetSection(Respaldo.RespaldoOptions.Seccion));
        // El respaldo con BACKUP DATABASE es de SQL Server; en Supabase los respaldos los administra la plataforma.
        if (!postgres) services.AddHostedService<Respaldo.RespaldoHostedService>();
        services.AddScoped<IIcalTokenService, IcalTokenService>();
        services.AddScoped<IPlanTratamientoRepository, PlanTratamientoRepository>();
        services.AddScoped<ICatalogoEjercicioRepository, CatalogoEjercicioRepository>();
        services.AddScoped<IConfiguracionRepository, ConfiguracionRepository>();
        services.AddScoped<DbInitializer>();
        return services;
    }
}
