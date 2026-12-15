using FluentValidation;

namespace NeuroAlivio.Application.Pacientes;

public sealed class ListarPacientesValidator : AbstractValidator<ListarPacientesConsulta>
{
    public ListarPacientesValidator()
    {
        RuleFor(x => x.Pagina).GreaterThanOrEqualTo(1);
        RuleFor(x => x.TamanoPagina).InclusiveBetween(1, 100);
        RuleFor(x => x.Busqueda).MaximumLength(100);
    }
}
