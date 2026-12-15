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
        services.AddDbContext<NeuroAlivioDbContext>((sp, opt) =>
            opt.UseSqlServer(config.GetConnectionString("Default")
                    ?? throw new InvalidOperationException("Falta ConnectionStrings:Default (User Secrets)."))
               .AddInterceptors(sp.GetRequiredService<AuditoriaInterceptor>()));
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
        services.AddHostedService<Respaldo.RespaldoHostedService>();
        services.AddScoped<IIcalTokenService, IcalTokenService>();
        services.AddScoped<IPlanTratamientoRepository, PlanTratamientoRepository>();
        services.AddScoped<ICatalogoEjercicioRepository, CatalogoEjercicioRepository>();
        services.AddScoped<IConfiguracionRepository, ConfiguracionRepository>();
        services.AddScoped<DbInitializer>();
        return services;
    }
}
