using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Application.Tests;

/// <summary>Repositorios en memoria que comparten un mismo «almacén» para probar los servicios de aplicación.</summary>
public sealed class Mundo
{
    public List<Paciente> Pacientes { get; } = [];
    public List<Cita> Citas { get; } = [];
    public List<Sesion> Sesiones { get; } = [];
    public List<CatalogoEjercicio> Catalogo { get; } = [];
    public List<UmbralAlerta> Umbrales { get; } = [];
    public ConfiguracionConsulta Config { get; } = new() { Id = Guid.NewGuid() };
    public Usuario Usuario { get; } = new();
    public DateTimeOffset Ahora { get; set; } = new(2026, 12, 15, 10, 0, 0, TimeSpan.FromHours(-3));
    public int Guardados { get; private set; }

    public IReloj Reloj => new RelojFijo(this);
    public IUnidadDeTrabajo Uow => new UowFalso(this);
    public IPacienteRepository PacienteRepo => new PacienteRepoFalso(this);
    public ICitaRepository CitaRepo => new CitaRepoFalso(this);
    public ISesionRepository SesionRepo => new SesionRepoFalso(this);
    public IPlanTratamientoRepository PlanRepo => new PlanRepoFalso(this);
    public ICatalogoEjercicioRepository CatalogoRepo => new CatalogoRepoFalso(this);
    public IConfiguracionRepository ConfigRepo => new ConfigRepoFalso(this);
    public IUmbralAlertaRepository UmbralRepo => new UmbralRepoFalso(this);

    public Paciente NuevoPaciente(string nombre = "Rosa Pérez", string rut = "12345678-5", string? kine = null, ProgramaVivifrail? programa = ProgramaVivifrail.B,
        bool e = true, int semana = 4)
    {
        var p = new Paciente
        {
            NombreCompleto = nombre, Rut = Rut.Crear(rut), FechaNacimiento = new DateOnly(1948, 5, 1), Sexo = Sexo.Femenino,
            Estado = EstadoPaciente.EnTratamiento, KinesiologoId = kine, Antecedente = new AntecedenteClinico { DiagnosticosComorbilidades = "Tendinopatía patelar · HTA" }
        };
        if (programa is { } prog)
            p.Planes.Add(new PlanTratamiento { PacienteId = p.Id, Programa = prog, ComponenteE = e, SemanaActual = semana, FechaInicio = new DateOnly(2026, 11, 17) });
        Pacientes.Add(p);
        return p;
    }

    public Sesion NuevaSesion(Paciente p, int semana, int numero, EstadoLogro[] logros, EstadoSesion estado = EstadoSesion.Completada, int? eva = null)
    {
        var s = new Sesion
        {
            PacienteId = p.Id, PlanTratamientoId = p.Planes.First().Id, Semana = semana, NumeroSesion = numero, Estado = estado,
            Fecha = Ahora.AddDays(-(20 - numero)), EvaBasal = eva
        };
        foreach (var l in logros) s.Registros.Add(new RegistroEjercicio { Logrado = l, Ejercicio = new CatalogoEjercicio { Bloque = BloqueEjercicio.Fuerza } });
        p.Sesiones.Add(s); Sesiones.Add(s);
        return s;
    }

    private sealed class RelojFijo(Mundo m) : IReloj { public DateTimeOffset Ahora => m.Ahora; }
    private sealed class UowFalso(Mundo m) : IUnidadDeTrabajo { public Task<int> GuardarCambiosAsync(CancellationToken ct = default) => Task.FromResult(++m.Guardados); }

    private sealed class PacienteRepoFalso(Mundo m) : IPacienteRepository
    {
        private IEnumerable<Paciente> Alcance(string? k) => m.Pacientes.Where(p => k is null || p.KinesiologoId == k);
        public Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(m.Pacientes.FirstOrDefault(p => p.Id == id));
        public Task<Paciente?> ObtenerFichaAsync(Guid id, string? k, CancellationToken ct = default) => Task.FromResult(Alcance(k).FirstOrDefault(p => p.Id == id));
        public void AgregarAutorizacion(EvaluacionMedicaPrevia e, PlanTratamiento pl) { }
        public Task<Paciente?> ObtenerParaModificarAsync(Guid id, string? k, CancellationToken ct = default) => Task.FromResult(Alcance(k).FirstOrDefault(p => p.Id == id));
        public Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? b, string? k, CancellationToken ct = default)
        {
            var q = Alcance(k).Where(p => b is null || p.NombreCompleto.Contains(b)).OrderBy(p => p.NombreCompleto).ToList();
            return Task.FromResult(new Pagina<Paciente>(q.Skip((pagina - 1) * tamano).Take(tamano).ToList(), q.Count, pagina, tamano));
        }
        public Task<IReadOnlyList<Paciente>> ListarEnProgramaAsync(string? k, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Paciente>>(Alcance(k).Where(p => p.Estado == EstadoPaciente.EnTratamiento).ToList());
        public Task<bool> ExistePorRutAsync(string rut, CancellationToken ct = default) => Task.FromResult(m.Pacientes.Any(p => p.Rut.Normalizado == rut));
        public Task AgregarAsync(Paciente p, CancellationToken ct = default) { m.Pacientes.Add(p); return Task.CompletedTask; }
    }

    private sealed class CitaRepoFalso(Mundo m) : ICitaRepository
    {
        public Task<Cita?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(m.Citas.FirstOrDefault(c => c.Id == id));
        public Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset d, DateTimeOffset h, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Cita>>(m.Citas.Where(c => c.Inicio >= d && c.Inicio < h).OrderBy(c => c.Inicio).ToList());
        public Task<bool> ExisteSolapeAsync(DateTimeOffset i, DateTimeOffset f, Guid? excluir, CancellationToken ct = default) =>
            Task.FromResult(m.Citas.Any(c => c.Confirmacion != EstadoConfirmacion.Cancelada && c.Id != excluir && c.Inicio < f && c.Fin > i));
        public Task<IReadOnlyList<Cita>> ListarAsistenciaAsync(IReadOnlyCollection<Guid> ids, DateTimeOffset hasta, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Cita>>(m.Citas.Where(c => c.PacienteId is { } id && ids.Contains(id) && c.Inicio < hasta
                && c.Confirmacion is EstadoConfirmacion.Asistio or EstadoConfirmacion.NoAsistio).ToList());
        public Task AgregarAsync(Cita c, CancellationToken ct = default) { m.Citas.Add(c); return Task.CompletedTask; }
    }

    private sealed class SesionRepoFalso(Mundo m) : ISesionRepository
    {
        public Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(m.Sesiones.FirstOrDefault(s => s.Id == id));
        public Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid p, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Sesion>>(m.Sesiones.Where(s => s.PacienteId == p).ToList());
        public Task AgregarAsync(Sesion s, CancellationToken ct = default) { m.Sesiones.Add(s); m.Pacientes.FirstOrDefault(p => p.Id == s.PacienteId)?.Sesiones.Add(s); return Task.CompletedTask; }
    }

    private sealed class PlanRepoFalso(Mundo m) : IPlanTratamientoRepository
    {
        private IEnumerable<PlanTratamiento> Todos => m.Pacientes.SelectMany(p => p.Planes);
        public Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Todos.FirstOrDefault(p => p.Id == id));
        public Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Todos.Where(p => p.PacienteId == id).OrderByDescending(p => p.FechaInicio).FirstOrDefault());
        public Task<ObjetivoTratamiento?> ObtenerObjetivoAsync(Guid id, CancellationToken ct = default)
        {
            var o = Todos.SelectMany(p => p.Objetivos.Select(x => (Plan: p, Obj: x))).FirstOrDefault(x => x.Obj.Id == id);
            if (o.Obj is not null) o.Obj.Plan = o.Plan;
            return Task.FromResult(o.Obj);
        }
    }

    private sealed class CatalogoRepoFalso(Mundo m) : ICatalogoEjercicioRepository
    {
        public Task<IReadOnlyList<CatalogoEjercicio>> ListarPorProgramaAsync(ProgramaVivifrail p, bool iso, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<CatalogoEjercicio>>(m.Catalogo.Where(e => e.ProgramasAplica.Contains(p) && (iso || e.Bloque != BloqueEjercicio.Isometrico)).ToList());
    }

    private sealed class ConfigRepoFalso(Mundo m) : IConfiguracionRepository { public Task<ConfiguracionConsulta> ObtenerAsync(CancellationToken ct = default) => Task.FromResult(m.Config); }

    private sealed class UmbralRepoFalso(Mundo m) : IUmbralAlertaRepository
    {
        public Task<IReadOnlyList<UmbralAlerta>> ListarAsync(CancellationToken ct = default) => Task.FromResult<IReadOnlyList<UmbralAlerta>>(m.Umbrales);
        public Task<UmbralAlerta?> ObtenerPorClaveAsync(string c, CancellationToken ct = default) => Task.FromResult(m.Umbrales.FirstOrDefault(u => u.Clave == c));
    }
}

public sealed class Usuario : IUsuarioActual
{
    public string? Id { get; set; } = "kine-1";
    public string? Nombre { get; set; } = "Belén";
    public string? Ip => null;
    public bool EsAdministrador { get; set; } = true;
    public bool TieneAccesoClinico { get; set; } = true;
}
