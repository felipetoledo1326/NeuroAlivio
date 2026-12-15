using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Agenda;

public sealed class AgendaAppService(
    ICitaRepository citas, IPlanTratamientoRepository planes, IUnidadDeTrabajo uow, IValidator<CitaDto> validador,
    IUsuarioActual usuario, IPacienteRepository pacientes) : IAgendaAppService
{
    public async Task<IReadOnlyList<PacienteAgendaDto>> BuscarPacientesAsync(string? busqueda, CancellationToken ct = default)
    {
        var pagina = await pacientes.ListarAsync(1, 50, busqueda, usuario.AlcanceKinesiologoId, ct);
        return pagina.Items.Select(p => new PacienteAgendaDto(p.Id, p.NombreCompleto, Iniciales.De(p.NombreCompleto))).ToList();
    }

    public async Task<IReadOnlyList<CitaDto>> ObtenerDelDiaAsync(DateOnly fecha, CancellationToken ct = default)
    {
        var desde = ZonaHoraria.InicioDelDia(fecha);
        var lista = await citas.ListarPorRangoAsync(desde, desde.AddDays(1), ct);
        return Visibles(lista).Select(c => c.ADto()).ToList();
    }

    public async Task<IReadOnlyList<CitaAgendaDto>> ObtenerSemanaAsync(DateOnly desde, CancellationToken ct = default)
    {
        var inicio = ZonaHoraria.InicioDelDia(desde);
        var lista = await citas.ListarPorRangoAsync(inicio, inicio.AddDays(7), ct);
        var clinico = usuario.TieneAccesoClinico;
        return Visibles(lista).Select(c =>
        {
            var plan = clinico ? c.Paciente?.PlanVigente() : null;
            return new CitaAgendaDto(
                c.Id, c.PacienteId, c.Paciente?.NombreCompleto, c.Paciente is null ? null : Iniciales.De(c.Paciente.NombreCompleto),
                c.Tipo.ToString(), c.Inicio, c.Fin, c.Confirmacion.ToString(), c.RecordatorioWhatsApp, c.AvisarCuidador,
                c.RepetirSemanalHastaFinCiclo, c.SincronizarCalendario, plan?.Etiqueta(), plan?.SemanaActual, plan?.DuracionCicloSemanas);
        }).ToList();
    }

    public async Task<CitaDto> CrearAsync(CitaDto dto, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(dto, ct);
        var tipo = Enum.Parse<TipoCita>(dto.Tipo, true);
        var nuevas = new List<Cita> { Desde(dto, tipo, dto.Inicio, dto.Fin, dto.Id) };

        if (dto.RepetirSemanalmenteHastaFinCiclo && dto.PacienteId is { } pid)
        {
            var plan = await planes.ObtenerVigentePorPacienteAsync(pid, ct);
            if (plan is not null)
            {
                var finCiclo = plan.FechaInicio.ToDateTime(TimeOnly.MinValue).AddDays(plan.DuracionCicloSemanas * 7);
                for (var n = 1; ; n++)
                {
                    var inicio = dto.Inicio.AddDays(7 * n);
                    if (ZonaHoraria.ALocal(inicio).DateTime >= finCiclo) break;
                    nuevas.Add(Desde(dto, tipo, inicio, dto.Fin.AddDays(7 * n), Guid.Empty));
                }
            }
        }

        foreach (var c in nuevas)
            if (await citas.ExisteSolapeAsync(c.Inicio, c.Fin, null, ct))
                throw Extensiones.Error("inicio", $"Ya hay una cita en ese horario ({ZonaHoraria.ALocal(c.Inicio):dd-MM-yyyy HH:mm}).");

        foreach (var c in nuevas) await citas.AgregarAsync(c, ct);
        await uow.GuardarCambiosAsync(ct);
        return nuevas[0].ADto();
    }

    public async Task<CitaDto?> CambiarConfirmacionAsync(Guid id, string estado, CancellationToken ct = default)
    {
        if (!Enum.TryParse<EstadoConfirmacion>(estado, true, out var nuevo)) throw Extensiones.Error("estado", "Estado de confirmación inválido.");
        var cita = await citas.ObtenerPorIdAsync(id, ct);
        if (cita is null || !Visible(cita)) return null;
        cita.Confirmacion = nuevo;
        await uow.GuardarCambiosAsync(ct);
        return cita.ADto();
    }

    // Un kinesiólogo solo ve las citas de sus pacientes (y los bloqueos); el resto de roles ve toda la agenda.
    private bool Visible(Cita c) => usuario.AlcanceKinesiologoId is not { } k || c.Paciente is null || c.Paciente.KinesiologoId == k;
    private IEnumerable<Cita> Visibles(IEnumerable<Cita> l) => l.Where(Visible);

    private static Cita Desde(CitaDto d, TipoCita tipo, DateTimeOffset inicio, DateTimeOffset fin, Guid id) => new()
    {
        Id = id == Guid.Empty ? Guid.NewGuid() : id,
        PacienteId = tipo == TipoCita.Bloqueo ? null : d.PacienteId,
        Tipo = tipo, Inicio = inicio, Fin = fin,
        Confirmacion = Enum.Parse<EstadoConfirmacion>(d.Confirmacion, true),
        RecordatorioWhatsApp = d.RecordatorioWhatsApp, AvisarCuidador = d.AvisarCuidador,
        RepetirSemanalHastaFinCiclo = d.RepetirSemanalmenteHastaFinCiclo, SincronizarCalendario = d.SincronizarCalendario
    };
}

public static class CitaMappings
{
    public static CitaDto ADto(this Cita c) => new(
        c.Id, c.PacienteId, c.Tipo.ToString(), c.Inicio, c.Fin, c.Confirmacion.ToString(),
        c.RecordatorioWhatsApp, c.AvisarCuidador, c.RepetirSemanalHastaFinCiclo, c.SincronizarCalendario);
}
