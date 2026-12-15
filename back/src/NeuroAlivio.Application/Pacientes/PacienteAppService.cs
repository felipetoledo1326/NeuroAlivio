using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Pacientes;

public interface IPacienteAppService
{
    Task<PaginaDto<PacienteListadoDto>> ListarAsync(ListarPacientesConsulta consulta, CancellationToken ct = default);
    /// <returns>null si no existe o el usuario no tiene acceso a ese paciente.</returns>
    Task<PacienteFichaDto?> ObtenerFichaAsync(Guid id, CancellationToken ct = default);
    Task<ObjetivoDto?> MarcarObjetivoAsync(Guid objetivoId, bool logrado, CancellationToken ct = default);
}

public sealed class PacienteAppService(
    IPacienteRepository repositorio, IValidator<ListarPacientesConsulta> validador, IReloj reloj, IUsuarioActual usuario,
    IConfiguracionRepository configuracion, IUmbralAlertaRepository umbrales, IPlanTratamientoRepository planes,
    IUnidadDeTrabajo uow) : IPacienteAppService
{
    public async Task<PaginaDto<PacienteListadoDto>> ListarAsync(ListarPacientesConsulta consulta, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(consulta, ct);
        var pagina = await repositorio.ListarAsync(consulta.Pagina, consulta.TamanoPagina, consulta.Busqueda, usuario.AlcanceKinesiologoId, ct);
        var hoy = DateOnly.FromDateTime(reloj.Ahora.DateTime);
        return new PaginaDto<PacienteListadoDto>(
            pagina.Items.Select(p => p.ALista(hoy)).ToList(), pagina.Total, pagina.NumeroPagina, pagina.TamanoPagina);
    }

    public async Task<PacienteFichaDto?> ObtenerFichaAsync(Guid id, CancellationToken ct = default)
    {
        var p = await repositorio.ObtenerFichaAsync(id, usuario.AlcanceKinesiologoId, ct);
        if (p is null) return null;
        var hoy = DateOnly.FromDateTime(reloj.Ahora.DateTime);
        return p.AFicha(hoy, await configuracion.ObtenerAsync(ct), await Umbrales.CargarAsync(umbrales, ct));
    }

    public async Task<ObjetivoDto?> MarcarObjetivoAsync(Guid objetivoId, bool logrado, CancellationToken ct = default)
    {
        var o = await planes.ObtenerObjetivoAsync(objetivoId, ct);
        if (o is null) return null;
        // Respeta el alcance: un kinesiólogo solo modifica objetivos de sus pacientes.
        if (await repositorio.ObtenerFichaAsync(o.Plan!.PacienteId, usuario.AlcanceKinesiologoId, ct) is null) return null;
        o.Logrado = logrado;
        await uow.GuardarCambiosAsync(ct);
        return new ObjetivoDto(o.Id, o.Texto, o.Logrado);
    }
}
