using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Application.Sesiones;

namespace NeuroAlivio.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<ListarPacientesConsulta>, ListarPacientesValidator>();
        services.AddScoped<IValidator<CitaDto>, CitaValidator>();
        services.AddScoped<IValidator<RegistrarSesionDto>, RegistrarSesionValidator>();
        services.AddScoped<IPacienteAppService, PacienteAppService>();
        services.AddScoped<IAgendaAppService, AgendaAppService>();
        services.AddScoped<ISesionAppService, SesionAppService>();
        return services;
    }
}
