using FluentValidation;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Agenda;

public sealed class CitaValidator : AbstractValidator<CitaDto>
{
    /// <summary>Duración máxima de una cita (minutos).</summary>
    public const int DuracionMaximaMin = 480;

    public CitaValidator()
    {
        RuleFor(x => x.Tipo).Must(t => Enum.TryParse<TipoCita>(t, true, out _)).WithMessage("Tipo de cita inválido.");
        RuleFor(x => x.Confirmacion).Must(t => Enum.TryParse<EstadoConfirmacion>(t, true, out _)).WithMessage("Estado de confirmación inválido.");
        RuleFor(x => x.Fin).GreaterThan(x => x.Inicio).WithMessage("El fin debe ser posterior al inicio.");
        RuleFor(x => x).Must(x => x.Fin <= x.Inicio || (x.Fin - x.Inicio).TotalMinutes <= DuracionMaximaMin)
            .WithName("Fin").WithMessage($"Una cita no puede durar más de {DuracionMaximaMin / 60} horas.");
        RuleFor(x => x.PacienteId).NotNull()
            .When(x => !string.Equals(x.Tipo, nameof(TipoCita.Bloqueo), StringComparison.OrdinalIgnoreCase))
            .WithMessage("La cita requiere un paciente (solo los bloqueos no).");
    }
}
