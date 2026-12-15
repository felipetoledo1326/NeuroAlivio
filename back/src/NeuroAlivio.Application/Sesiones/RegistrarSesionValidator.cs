using FluentValidation;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Sesiones;

public sealed class RegistrarSesionValidator : AbstractValidator<RegistrarSesionDto>
{
    public RegistrarSesionValidator()
    {
        RuleFor(x => x.PacienteId).NotEmpty();
        RuleFor(x => x.PlanId).NotEmpty();
        RuleFor(x => x.Semana).GreaterThanOrEqualTo(1);
        RuleFor(x => x.NumeroSesion).GreaterThanOrEqualTo(1);
        RuleFor(x => x.Dosificacion).Must(Es<Dosificacion>).WithMessage("Dosificación inválida.");
        RuleFor(x => x.Estado).Must(Es<EstadoSesion>).WithMessage("Estado inválido.");
        RuleFor(x => x.EvaBasal).InclusiveBetween(0, 10).When(x => x.EvaBasal.HasValue);
        RuleFor(x => x.EvaPost).InclusiveBetween(0, 10).When(x => x.EvaPost.HasValue);
        RuleFor(x => x.SignosPre).NotNull().SetValidator(new SignosValidator());
        RuleFor(x => x.SignosPost!).SetValidator(new SignosValidator()).When(x => x.SignosPost is not null);
        RuleForEach(x => x.BanderasRojas).Must(Es<BanderaRoja>).WithMessage("Bandera roja inválida.");
        RuleForEach(x => x.Ejercicios).ChildRules(e =>
        {
            e.RuleFor(y => y.EjercicioId).NotEmpty();
            e.RuleFor(y => y.Logrado).Must(Es<EstadoLogro>).WithMessage("Logro inválido.");
        });
    }

    private static bool Es<T>(string? valor) where T : struct, Enum => Enum.TryParse<T>(valor, true, out _);

    private sealed class SignosValidator : AbstractValidator<SignosVitalesDto>
    {
        public SignosValidator()
        {
            RuleFor(x => x.PaSistolica).InclusiveBetween(50, 300).When(x => x.PaSistolica.HasValue);
            RuleFor(x => x.PaDiastolica).InclusiveBetween(30, 200).When(x => x.PaDiastolica.HasValue);
            RuleFor(x => x.Fc).InclusiveBetween(20, 250).When(x => x.Fc.HasValue);
            RuleFor(x => x.Spo2).InclusiveBetween(50, 100).When(x => x.Spo2.HasValue);
            RuleFor(x => x.Borg).InclusiveBetween(0, 10).When(x => x.Borg.HasValue);
        }
    }
}
