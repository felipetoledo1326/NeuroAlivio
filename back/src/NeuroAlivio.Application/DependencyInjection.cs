using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using NeuroAlivio.Application.Pacientes;

namespace NeuroAlivio.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<ListarPacientesConsulta>, ListarPacientesValidator>();
        services.AddScoped<IPacienteAppService, PacienteAppService>();
        return services;
    }
}
