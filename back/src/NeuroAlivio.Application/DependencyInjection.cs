using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Configuracion;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Application.Panel;
using NeuroAlivio.Application.Reportes;
using NeuroAlivio.Application.Sesiones;

namespace NeuroAlivio.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<ListarPacientesConsulta>, ListarPacientesValidator>();
        services.AddScoped<IValidator<NuevoPacienteDto>, NuevoPacienteValidator>();
        services.AddScoped<IValidator<AutorizacionMedicaDto>, AutorizacionMedicaValidator>();
        services.AddScoped<IValidator<CitaDto>, CitaValidator>();
        services.AddScoped<IValidator<RegistrarSesionDto>, RegistrarSesionValidator>();
        services.AddScoped<IValidator<ConfiguracionDto>, ConfiguracionValidator>();
        services.AddScoped<IPacienteAppService, PacienteAppService>();
        services.AddScoped<IIngresoPacienteService, IngresoPacienteService>();
        services.AddScoped<IAgendaAppService, AgendaAppService>();
        services.AddScoped<ISesionAppService, SesionAppService>();
        services.AddScoped<IPanelService, PanelService>();
        services.AddScoped<IReporteService, ReporteService>();
        services.AddScoped<IConfiguracionService, ConfiguracionService>();
        return services;
    }
}
