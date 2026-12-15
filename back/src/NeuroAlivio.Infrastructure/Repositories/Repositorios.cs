using Microsoft.EntityFrameworkCore;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Infrastructure.Persistence;

namespace NeuroAlivio.Infrastructure.Repositories;

public sealed class PacienteRepository(NeuroAlivioDbContext db) : IPacienteRepository
{
    private IQueryable<Paciente> Alcance(IQueryable<Paciente> q, string? kinesiologoId) =>
        kinesiologoId is null ? q : q.Where(p => p.KinesiologoId == kinesiologoId);

    public Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Pacientes.Include(p => p.Antecedente).FirstOrDefaultAsync(p => p.Id == id, ct);

    public Task<Paciente?> ObtenerFichaAsync(Guid id, string? soloDeKinesiologoId, CancellationToken ct = default) =>
        Alcance(Conjunto(), soloDeKinesiologoId).FirstOrDefaultAsync(p => p.Id == id, ct);

    public void AgregarAutorizacion(EvaluacionMedicaPrevia evaluacion, PlanTratamiento plan)
    {
        // Con claves Guid generadas en el cliente, EF trata a los hijos de un padre ya rastreado como existentes (UPDATE).
        db.Add(evaluacion);
        db.Add(plan);
    }

    public Task<Paciente?> ObtenerParaModificarAsync(Guid id, string? soloDeKinesiologoId, CancellationToken ct = default) =>
        Alcance(db.Pacientes.AsSplitQuery().Include(p => p.Antecedente).Include(p => p.EvaluacionesFuncionales).Include(p => p.Planes), soloDeKinesiologoId)
            .FirstOrDefaultAsync(p => p.Id == id, ct);

    private IQueryable<Paciente> Conjunto() => db.Pacientes.AsNoTracking().AsSplitQuery()
        .Include(p => p.Antecedente)
        .Include(p => p.EvaluacionesMedicas)
        .Include(p => p.EvaluacionesFuncionales)
        .Include(p => p.Planes).ThenInclude(pl => pl.Objetivos)
        .Include(p => p.Sesiones).ThenInclude(s => s.Registros).ThenInclude(r => r.Ejercicio);

    public async Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? busqueda, string? soloDeKinesiologoId, CancellationToken ct = default)
    {
        var q = Alcance(db.Pacientes.AsNoTracking(), soloDeKinesiologoId);
        if (!string.IsNullOrWhiteSpace(busqueda))
        {
            var t = busqueda.Trim();
            var minus = t.ToLower();   // sin distinguir mayúsculas en ambos motores (PostgreSQL sí las distingue)
            q = q.Where(p => p.NombreCompleto.ToLower().Contains(minus));
        }
        var total = await q.CountAsync(ct);
        var items = await q.OrderBy(p => p.NombreCompleto).Skip((pagina - 1) * tamano).Take(tamano).ToListAsync(ct);
        return new Pagina<Paciente>(items, total, pagina, tamano);
    }

    public async Task<IReadOnlyList<Paciente>> ListarEnProgramaAsync(string? soloDeKinesiologoId, CancellationToken ct = default) =>
        await Alcance(Conjunto(), soloDeKinesiologoId).Where(p => p.Estado == EstadoPaciente.EnTratamiento)
            .OrderBy(p => p.NombreCompleto).ToListAsync(ct);

    public Task<bool> ExistePorRutAsync(string rutNormalizado, CancellationToken ct = default)
    {
        var rut = NeuroAlivio.Domain.ValueObjects.Rut.Crear(rutNormalizado);
        return db.Pacientes.AnyAsync(p => p.Rut == rut, ct);
    }

    public async Task AgregarAsync(Paciente paciente, CancellationToken ct = default) => await db.Pacientes.AddAsync(paciente, ct);
}

public sealed class SesionRepository(NeuroAlivioDbContext db) : ISesionRepository
{
    public Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Sesiones.Include(s => s.Registros).FirstOrDefaultAsync(s => s.Id == id, ct);

    public async Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid pacienteId, CancellationToken ct = default) =>
        await db.Sesiones.AsNoTracking().Include(s => s.Registros).ThenInclude(r => r.Ejercicio)
            .Where(s => s.PacienteId == pacienteId).OrderByDescending(s => s.Fecha).ToListAsync(ct);

    public async Task AgregarAsync(Sesion sesion, CancellationToken ct = default) => await db.Sesiones.AddAsync(sesion, ct);
}

public sealed class CitaRepository(NeuroAlivioDbContext db) : ICitaRepository
{
    public Task<Cita?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Citas.Include(c => c.Paciente).FirstOrDefaultAsync(c => c.Id == id, ct);

    public async Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset desde, DateTimeOffset hasta, CancellationToken ct = default) =>
        await db.Citas.AsNoTracking().Include(c => c.Paciente).ThenInclude(p => p!.Planes)
            .Where(c => c.Inicio >= desde && c.Inicio < hasta).OrderBy(c => c.Inicio).ToListAsync(ct);

    public Task<bool> ExisteSolapeAsync(DateTimeOffset inicio, DateTimeOffset fin, Guid? excluirCitaId, CancellationToken ct = default) =>
        db.Citas.AnyAsync(c => c.Confirmacion != EstadoConfirmacion.Cancelada && c.Id != excluirCitaId
            && c.Inicio < fin && c.Fin > inicio, ct);

    public async Task<IReadOnlyList<Cita>> ListarAsistenciaAsync(IReadOnlyCollection<Guid> pacienteIds, DateTimeOffset hasta, CancellationToken ct = default) =>
        await db.Citas.AsNoTracking().Where(c => c.PacienteId != null && pacienteIds.Contains(c.PacienteId.Value) && c.Inicio < hasta
            && (c.Confirmacion == EstadoConfirmacion.Asistio || c.Confirmacion == EstadoConfirmacion.NoAsistio)).ToListAsync(ct);

    public async Task AgregarAsync(Cita cita, CancellationToken ct = default) => await db.Citas.AddAsync(cita, ct);
}

public sealed class UmbralAlertaRepository(NeuroAlivioDbContext db) : IUmbralAlertaRepository
{
    public async Task<IReadOnlyList<UmbralAlerta>> ListarAsync(CancellationToken ct = default) =>
        await db.Umbrales.AsNoTracking().OrderBy(u => u.Clave).ToListAsync(ct);

    public Task<UmbralAlerta?> ObtenerPorClaveAsync(string clave, CancellationToken ct = default) =>
        db.Umbrales.FirstOrDefaultAsync(u => u.Clave == clave, ct);
}

public sealed class PlanTratamientoRepository(NeuroAlivioDbContext db) : IPlanTratamientoRepository
{
    public Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Planes.FirstOrDefaultAsync(p => p.Id == id, ct);

    public Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid pacienteId, CancellationToken ct = default) =>
        db.Planes.Where(p => p.PacienteId == pacienteId).OrderByDescending(p => p.FechaInicio).FirstOrDefaultAsync(ct);

    public Task<ObjetivoTratamiento?> ObtenerObjetivoAsync(Guid objetivoId, CancellationToken ct = default) =>
        db.Set<ObjetivoTratamiento>().Include(o => o.Plan).FirstOrDefaultAsync(o => o.Id == objetivoId, ct);
}

public sealed class CatalogoEjercicioRepository(NeuroAlivioDbContext db) : ICatalogoEjercicioRepository
{
    public async Task<IReadOnlyList<CatalogoEjercicio>> ListarPorProgramaAsync(ProgramaVivifrail programa, bool incluirIsometricos, CancellationToken ct = default)
    {
        var todos = await db.CatalogoEjercicios.AsNoTracking().ToListAsync(ct);
        return todos.Where(e => e.ProgramasAplica.Contains(programa) && (incluirIsometricos || e.Bloque != BloqueEjercicio.Isometrico))
            .OrderBy(e => e.Bloque).ThenBy(e => e.PaginaReferenciaVivifrail).ThenBy(e => e.Nombre).ToList();
    }
}

public sealed class ConfiguracionRepository(NeuroAlivioDbContext db) : IConfiguracionRepository
{
    public async Task<ConfiguracionConsulta> ObtenerAsync(CancellationToken ct = default) =>
        await db.Configuraciones.Include(c => c.Horario).OrderBy(c => c.CreadoEn).FirstAsync(ct);
}
