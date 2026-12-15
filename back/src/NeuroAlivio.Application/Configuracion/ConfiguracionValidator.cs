using FluentValidation;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Configuracion;

public sealed class ConfiguracionValidator : AbstractValidator<ConfiguracionDto>
{
    public ConfiguracionValidator()
    {
        RuleFor(x => x.Nombre).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Modalidad).Must(Es<ModalidadAtencion>).WithMessage("Modalidad inválida.");
        RuleFor(x => x.Reevaluacion).Must(Es<PlanReevaluacion>).WithMessage("Plan de reevaluación inválido.");
        RuleFor(x => x.AccionBajaAdherencia).Must(Es<AccionBajaAdherencia>);
        RuleFor(x => x.PrivacidadCalendario).Must(Es<PrivacidadCalendario>);
        RuleFor(x => x.Respaldo).Must(Es<FrecuenciaRespaldo>);
        RuleForEach(x => x.ProgramasHabilitados).Must(Es<ProgramaVivifrail>).WithMessage("Programa inválido.");
        RuleForEach(x => x.CalendariosConectados).Must(Es<ProveedorCalendario>).WithMessage("Calendario inválido.");
        RuleFor(x => x.DuracionSesionSupervisadaMin).InclusiveBetween(10, 240);
        RuleFor(x => x.DuracionReevaluacionMin).InclusiveBetween(10, 240);
        RuleFor(x => x.DuracionEvaluacionIngresoMin).InclusiveBetween(10, 240);
        RuleFor(x => x.TiempoEntrePacientesMin).InclusiveBetween(0, 120);
        RuleFor(x => x.SesionesPorSemanaPorDefecto).InclusiveBetween(1, 5);
        RuleFor(x => x.DuracionCicloSemanas).InclusiveBetween(4, 52);
        RuleFor(x => x.CierreInactividadMin).InclusiveBetween(1, 240);
        RuleFor(x => x.ConservacionFichasAnios).GreaterThanOrEqualTo(15)
            .WithMessage("Las fichas clínicas se conservan un mínimo de 15 años.");
        RuleForEach(x => x.Horario).ChildRules(h =>
        {
            h.RuleFor(y => y.Dia).Must(Es<DayOfWeek>).WithMessage("Día inválido.");
            h.RuleFor(y => y.Apertura).Must(Hora).WithMessage("Hora de inicio inválida (HH:mm).");
            h.RuleFor(y => y.Cierre).Must(Hora).WithMessage("Hora de término inválida (HH:mm).");
            h.RuleFor(y => y).Must(y => !Hora(y.Apertura) || !Hora(y.Cierre) || TimeOnly.Parse(y.Cierre) > TimeOnly.Parse(y.Apertura))
                .WithMessage("El término debe ser posterior al inicio.");
        });
    }

    private static bool Es<T>(string? v) where T : struct, Enum => Enum.TryParse<T>(v, true, out _);
    private static bool Hora(string? v) => TimeOnly.TryParseExact(v, "HH:mm", out _);
}
