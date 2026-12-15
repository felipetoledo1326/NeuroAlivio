using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Sesiones;

public sealed class SesionAppService(
    ISesionRepository sesiones, IPacienteRepository pacientes, IPlanTratamientoRepository planes,
    IUnidadDeTrabajo uow, IValidator<RegistrarSesionDto> validador) : ISesionAppService
{
    public async Task<SesionResumenDto> RegistrarAsync(RegistrarSesionDto dto, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(dto, ct);

        if (dto.Id != Guid.Empty && await sesiones.ObtenerPorIdAsync(dto.Id, ct) is { } existente)
            return existente.AResumen();

        var paciente = await pacientes.ObtenerPorIdAsync(dto.PacienteId, ct)
            ?? throw new ValidacionException(new Dictionary<string, string[]> { ["pacienteId"] = ["El paciente no existe."] });
        var plan = await planes.ObtenerPorIdAsync(dto.PlanId, ct);
        if (plan is null || plan.PacienteId != paciente.Id)
            throw new ValidacionException(new Dictionary<string, string[]> { ["planId"] = ["El plan no existe o no pertenece al paciente."] });

        var sesion = new Sesion
        {
            Id = dto.Id == Guid.Empty ? Guid.NewGuid() : dto.Id,
            PacienteId = dto.PacienteId, PlanTratamientoId = dto.PlanId,
            Semana = dto.Semana, NumeroSesion = dto.NumeroSesion, Fecha = dto.Fecha,
            Dosificacion = Enum.Parse<Dosificacion>(dto.Dosificacion, true),
            Pre = dto.SignosPre.ADominio(), Post = dto.SignosPost?.ADominio() ?? new SignosVitales(),
            EvaBasal = dto.EvaBasal, EvaPost = dto.EvaPost,
            BanderasRojas = (dto.BanderasRojas ?? []).Select(b => Enum.Parse<BanderaRoja>(b, true)).Distinct().ToList(),
            Estado = Enum.Parse<EstadoSesion>(dto.Estado, true),
            Observaciones = dto.Observaciones, IndicacionesDomicilio = dto.IndicacionesDomicilio,
        };
        foreach (var e in dto.Ejercicios ?? [])
            sesion.Registros.Add(new RegistroEjercicio
            {
                CatalogoEjercicioId = e.EjercicioId, DosisIndicada = e.DosisIndicada,
                Logrado = Enum.Parse<EstadoLogro>(e.Logrado, true)
            });

        await sesiones.AgregarAsync(sesion, ct);
        await uow.GuardarCambiosAsync(ct);
        return sesion.AResumen();
    }
}

internal static class SesionMappings
{
    public static SignosVitales ADominio(this SignosVitalesDto d) => new()
    { PaSistolica = d.PaSistolica, PaDiastolica = d.PaDiastolica, FrecuenciaCardiaca = d.Fc, SpO2 = d.Spo2, Borg = d.Borg };

    public static SesionResumenDto AResumen(this Sesion s) =>
        new(s.Id, s.PacienteId, s.Semana, s.NumeroSesion, s.Fecha, s.Estado.ToString(), s.PorcentajeLogrado);
}
