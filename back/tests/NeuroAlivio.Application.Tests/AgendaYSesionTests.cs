using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Sesiones;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Application.Tests;

public class AgendaYSesionTests
{
    private sealed class Uow : IUnidadDeTrabajo { public Task<int> GuardarCambiosAsync(CancellationToken ct = default) => Task.FromResult(0); }
    private sealed class Citas : ICitaRepository
    {
        public List<Cita> Datos { get; } = [];
        public Task<IReadOnlyList<Cita>> ListarPorRangoAsync(DateTimeOffset d, DateTimeOffset h, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Cita>>(Datos.Where(c => c.Inicio >= d && c.Inicio < h).ToList());
        public Task AgregarAsync(Cita c, CancellationToken ct = default) { Datos.Add(c); return Task.CompletedTask; }
    }
    private sealed class Planes(PlanTratamiento? plan) : IPlanTratamientoRepository
    {
        public Task<PlanTratamiento?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(plan);
        public Task<PlanTratamiento?> ObtenerVigentePorPacienteAsync(Guid p, CancellationToken ct = default) => Task.FromResult(plan);
    }
    private sealed class Sesiones : ISesionRepository
    {
        public List<Sesion> Datos { get; } = [];
        public Task<Sesion?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Datos.FirstOrDefault(s => s.Id == id));
        public Task<IReadOnlyList<Sesion>> ListarPorPacienteAsync(Guid p, CancellationToken ct = default) => Task.FromResult<IReadOnlyList<Sesion>>(Datos);
        public Task AgregarAsync(Sesion s, CancellationToken ct = default) { Datos.Add(s); return Task.CompletedTask; }
    }
    private sealed class Pacientes(Paciente? p) : IPacienteRepository
    {
        public Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(p);
        public Task<NeuroAlivio.Domain.Common.Pagina<Paciente>> ListarAsync(int a, int b, string? c, CancellationToken ct = default) => throw new NotImplementedException();
        public Task AgregarAsync(Paciente x, CancellationToken ct = default) => Task.CompletedTask;
    }

    private static CitaDto Cita(Guid? paciente, string tipo = "SesionSupervisada", bool repite = false) =>
        new(Guid.NewGuid(), paciente, tipo, new DateTimeOffset(2026, 3, 2, 10, 0, 0, TimeSpan.FromHours(-3)),
            new DateTimeOffset(2026, 3, 2, 10, 45, 0, TimeSpan.FromHours(-3)), "Pendiente", false, false, repite, true);

    [Fact]
    public async Task Cita_sin_paciente_solo_se_permite_como_bloqueo()
    {
        var s = new AgendaAppService(new Citas(), new Planes(null), new Uow(), new CitaValidator());
        await Assert.ThrowsAsync<ValidacionException>(() => s.CrearAsync(Cita(null)));
        var r = await s.CrearAsync(Cita(null, "Bloqueo"));
        Assert.Null(r.PacienteId);
    }

    [Fact]
    public async Task Repeticion_semanal_crea_las_citas_hasta_fin_de_ciclo()
    {
        var citas = new Citas();
        var pid = Guid.NewGuid();
        var plan = new PlanTratamiento { PacienteId = pid, FechaInicio = new DateOnly(2026, 3, 2), DuracionCicloSemanas = 12 };
        var s = new AgendaAppService(citas, new Planes(plan), new Uow(), new CitaValidator());
        await s.CrearAsync(Cita(pid, repite: true));
        Assert.Equal(12, citas.Datos.Count); // una por semana del ciclo
    }

    private static RegistrarSesionDto SesionDto(Guid id, Guid pid, Guid planId) => new(
        id, pid, planId, 1, 1, DateTimeOffset.UtcNow, "Mantener", new SignosVitalesDto(120, 80, 70, 96, 2), null, 2, null,
        ["Mareo"], "Completada", null, null,
        [new EjercicioSesionDto(Guid.NewGuid(), "3x10", "Completo"), new EjercicioSesionDto(Guid.NewGuid(), "3x10", "NoRealizado")]);

    [Fact]
    public async Task Registrar_sesion_calcula_logro_y_es_idempotente()
    {
        var pid = Guid.NewGuid(); var planId = Guid.NewGuid(); var id = Guid.NewGuid();
        var paciente = new Paciente { Id = pid, Rut = Rut.Crear("12345678-5") };
        var plan = new PlanTratamiento { Id = planId, PacienteId = pid };
        var repo = new Sesiones();
        var s = new SesionAppService(repo, new Pacientes(paciente), new Planes(plan), new Uow(), new RegistrarSesionValidator());

        var r1 = await s.RegistrarAsync(SesionDto(id, pid, planId));
        var r2 = await s.RegistrarAsync(SesionDto(id, pid, planId)); // reenvío desde la cola offline
        Assert.Equal(0.5m, r1.PorcentajeLogrado);
        Assert.Single(repo.Datos);
        Assert.Equal(r1.Id, r2.Id);
    }

    [Fact]
    public async Task Registrar_sesion_rechaza_datos_fuera_de_rango()
    {
        var dto = SesionDto(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid()) with { EvaBasal = 11 };
        var s = new SesionAppService(new Sesiones(), new Pacientes(null), new Planes(null), new Uow(), new RegistrarSesionValidator());
        await Assert.ThrowsAsync<ValidacionException>(() => s.RegistrarAsync(dto));
    }
}
