using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Repositories;

public interface IUnidadDeTrabajo
{
    Task<int> GuardarCambiosAsync(CancellationToken ct = default);
}

/// <remarks>
/// <c>soloDeKinesiologoId</c>: si no es nulo, restringe a los pacientes de ese kinesiólogo
/// (un Kinesiólogo que no es Administrador solo ve sus pacientes).
/// </remarks>
public interface IPacienteRepository
{
    Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    /// <summary>Ficha completa con antecedentes, evaluaciones, planes (y objetivos) y sesiones (con registros y ejercicios).</summary>
    Task<Paciente?> ObtenerFichaAsync(Guid id, string? soloDeKinesiologoId, CancellationToken ct = default);
    /// <summary>Paciente con seguimiento de cambios, evaluaciones y planes, para modificarlo (p. ej. autorización médica).</summary>
    Task<Paciente?> ObtenerParaModificarAsync(Guid id, string? soloDeKinesiologoId, CancellationToken ct = default);
    Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? busqueda, string? soloDeKinesiologoId, CancellationToken ct = default);
    /// <summary>Pacientes EnTratamiento con los mismos datos que la ficha, para panel y reportes.</summary>
    Task<IReadOnlyList<Paciente>> ListarEnProgramaAsync(string? soloDeKinesiologoId, CancellationToken ct = default);
    Task<bool> ExistePorRutAsync(string rutNormalizado, CancellationToken ct = default);
    Task AgregarAsync(Paciente paciente, CancellationToken ct = default);
    /// <summary>Marca como nuevas la evaluación médica y el plan de una autorización (el paciente ya está rastreado).</summary>
    void AgregarAutorizacion(EvaluacionMedicaPrevia evaluacion, PlanTratamiento plan);
}

public interface ISesionRepository
{
    Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid pacienteId, CancellationToken ct = default);
    Task AgregarAsync(Sesion sesion, CancellationToken ct = default);
}

public interface ICitaRepository
{
    Task<Cita?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset desde, DateTimeOffset hasta, CancellationToken ct = default);
    /// <summary>Citas no canceladas que se solapan con el intervalo (para detectar conflictos de agenda).</summary>
    Task<bool> ExisteSolapeAsync(DateTimeOffset inicio, DateTimeOffset fin, Guid? excluirCitaId, CancellationToken ct = default);
    /// <summary>Citas ya marcadas «Asistió» o «No asistió» (anteriores a <paramref name="hasta"/>) de los pacientes indicados.</summary>
    Task<IReadOnlyList<Cita>> ListarAsistenciaAsync(IReadOnlyCollection<Guid> pacienteIds, DateTimeOffset hasta, CancellationToken ct = default);
    Task AgregarAsync(Cita cita, CancellationToken ct = default);
}

public interface IUmbralAlertaRepository
{
    Task<IReadOnlyList<UmbralAlerta>> ListarAsync(CancellationToken ct = default);
    /// <summary>Con seguimiento de cambios, para actualizar.</summary>
    Task<UmbralAlerta?> ObtenerPorClaveAsync(string clave, CancellationToken ct = default);
}

public interface IPlanTratamientoRepository
{
    Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default);
    Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid pacienteId, CancellationToken ct = default);
    Task<ObjetivoTratamiento?> ObtenerObjetivoAsync(Guid objetivoId, CancellationToken ct = default);
}

public interface ICatalogoEjercicioRepository
{
    /// <summary>Ejercicios del programa; los isométricos solo si <paramref name="incluirIsometricos"/>.</summary>
    Task<IReadOnlyList<CatalogoEjercicio>> ListarPorProgramaAsync(ProgramaVivifrail programa, bool incluirIsometricos, CancellationToken ct = default);
}

public interface IConfiguracionRepository
{
    /// <summary>La configuración única de la consulta, con seguimiento de cambios.</summary>
    Task<ConfiguracionConsulta> ObtenerAsync(CancellationToken ct = default);
}
