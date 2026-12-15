using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;

namespace NeuroAlivio.Domain.Repositories;

public interface IUnidadDeTrabajo
{
    Task<int> GuardarCambiosAsync(CancellationToken ct = default);
}

public interface IPacienteRepository
{
    Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? busqueda, CancellationToken ct = default);
    Task AgregarAsync(Paciente paciente, CancellationToken ct = default);
}

public interface ISesionRepository
{
    Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid pacienteId, CancellationToken ct = default);
    Task AgregarAsync(Sesion sesion, CancellationToken ct = default);
}

public interface ICitaRepository
{
    Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset desde, DateTimeOffset hasta, CancellationToken ct = default);
    Task AgregarAsync(Cita cita, CancellationToken ct = default);
}

public interface IUmbralAlertaRepository
{
    Task<IReadOnlyList<UmbralAlerta>> ListarAsync(CancellationToken ct = default);
}

public interface IPlanTratamientoRepository
{
    Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid pacienteId, CancellationToken ct = default);
}
