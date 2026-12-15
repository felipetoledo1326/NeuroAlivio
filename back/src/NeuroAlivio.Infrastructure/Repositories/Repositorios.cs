using Microsoft.EntityFrameworkCore;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Infrastructure.Persistence;

namespace NeuroAlivio.Infrastructure.Repositories;

public sealed class PacienteRepository(NeuroAlivioDbContext db) : IPacienteRepository
{
    public Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Pacientes.Include(p => p.Antecedente).FirstOrDefaultAsync(p => p.Id == id, ct);

    public async Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? busqueda, CancellationToken ct = default)
    {
        var q = db.Pacientes.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(busqueda))
        {
            var t = busqueda.Trim();
            q = q.Where(p => p.NombreCompleto.Contains(t));
        }
        var total = await q.CountAsync(ct);
        var items = await q.OrderBy(p => p.NombreCompleto).Skip((pagina - 1) * tamano).Take(tamano).ToListAsync(ct);
        return new Pagina<Paciente>(items, total, pagina, tamano);
    }

    public async Task AgregarAsync(Paciente paciente, CancellationToken ct = default) => await db.Pacientes.AddAsync(paciente, ct);
}

public sealed class SesionRepository(NeuroAlivioDbContext db) : ISesionRepository
{
    public Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Sesiones.Include(s => s.Registros).FirstOrDefaultAsync(s => s.Id == id, ct);

    public async Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid pacienteId, CancellationToken ct = default) =>
        await db.Sesiones.AsNoTracking().Include(s => s.Registros)
            .Where(s => s.PacienteId == pacienteId).OrderByDescending(s => s.Fecha).ToListAsync(ct);

    public async Task AgregarAsync(Sesion sesion, CancellationToken ct = default) => await db.Sesiones.AddAsync(sesion, ct);
}

public sealed class CitaRepository(NeuroAlivioDbContext db) : ICitaRepository
{
    public async Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset desde, DateTimeOffset hasta, CancellationToken ct = default) =>
        await db.Citas.AsNoTracking().Include(c => c.Paciente)
            .Where(c => c.Inicio >= desde && c.Inicio < hasta).OrderBy(c => c.Inicio).ToListAsync(ct);

    public async Task AgregarAsync(Cita cita, CancellationToken ct = default) => await db.Citas.AddAsync(cita, ct);
}

public sealed class UmbralAlertaRepository(NeuroAlivioDbContext db) : IUmbralAlertaRepository
{
    public async Task<IReadOnlyList<UmbralAlerta>> ListarAsync(CancellationToken ct = default) =>
        await db.Umbrales.AsNoTracking().OrderBy(u => u.Clave).ToListAsync(ct);
}

public sealed class PlanTratamientoRepository(NeuroAlivioDbContext db) : IPlanTratamientoRepository
{
    public Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) =>
        db.Planes.FirstOrDefaultAsync(p => p.Id == id, ct);

    public Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid pacienteId, CancellationToken ct = default) =>
        db.Planes.Where(p => p.PacienteId == pacienteId).OrderByDescending(p => p.FechaInicio).FirstOrDefaultAsync(ct);
}
