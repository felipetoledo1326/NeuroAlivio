using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Agenda;

public sealed class AgendaAppService(
    ICitaRepository citas, IPlanTratamientoRepository planes, IUnidadDeTrabajo uow, IValidator<CitaDto> validador) : IAgendaAppService
{
    public async Task<IReadOnlyList<CitaDto>> ObtenerDelDiaAsync(DateOnly fecha, CancellationToken ct = default)
    {
        var desde = ZonaHoraria.InicioDelDia(fecha);
        var lista = await citas.ListarPorRangoAsync(desde, desde.AddDays(1), ct);
        return lista.Select(c => c.ADto()).ToList();
    }

    public async Task<CitaDto> CrearAsync(CitaDto dto, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(dto, ct);
        var tipo = Enum.Parse<TipoCita>(dto.Tipo, true);

        var primera = Desde(dto, tipo, dto.Inicio, dto.Fin);
        await citas.AgregarAsync(primera, ct);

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
                    await citas.AgregarAsync(Desde(dto, tipo, inicio, dto.Fin.AddDays(7 * n)), ct);
                }
            }
        }
        await uow.GuardarCambiosAsync(ct);
        return primera.ADto();
    }

    private static Cita Desde(CitaDto d, TipoCita tipo, DateTimeOffset inicio, DateTimeOffset fin) => new()
    {
        Id = inicio == d.Inicio && d.Id != Guid.Empty ? d.Id : Guid.NewGuid(),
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
