using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Pacientes;

public interface IPacienteAppService
{
    Task<PaginaDto<PacienteListadoDto>> ListarAsync(ListarPacientesConsulta consulta, CancellationToken ct = default);
}

public sealed class PacienteAppService(
    IPacienteRepository repositorio,
    IValidator<ListarPacientesConsulta> validador,
    IReloj reloj) : IPacienteAppService
{
    public async Task<PaginaDto<PacienteListadoDto>> ListarAsync(ListarPacientesConsulta consulta, CancellationToken ct = default)
    {
        var resultado = await validador.ValidateAsync(consulta, ct);
        if (!resultado.IsValid)
            throw new ValidacionException(resultado.Errors
                .GroupBy(e => e.PropertyName)
                .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray()));

        var pagina = await repositorio.ListarAsync(consulta.Pagina, consulta.TamanoPagina, consulta.Busqueda, ct);
        var hoy = DateOnly.FromDateTime(reloj.Ahora.DateTime);
        return new PaginaDto<PacienteListadoDto>(
            pagina.Items.Select(p => p.ALista(hoy)).ToList(), pagina.Total, pagina.NumeroPagina, pagina.TamanoPagina);
    }
}
