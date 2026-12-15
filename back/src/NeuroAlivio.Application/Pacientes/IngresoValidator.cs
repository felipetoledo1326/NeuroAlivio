using FluentValidation;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Application.Pacientes;

public sealed class NuevoPacienteValidator : AbstractValidator<NuevoPacienteDto>
{
    private static readonly string[] Tramos = ["MenosDe10", "De10a30", "De30a45", "MasDe45"];
    private static readonly string[] Bloques = ["Ninguno", "Isometricos", "Otro"];

    public NuevoPacienteValidator()
    {
        RuleFor(x => x.NombreCompleto).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Rut).Must(r => Rut.TryParse(r, out _)).WithMessage("RUT inválido (revisa el dígito verificador).");
        RuleFor(x => x.FechaNacimiento).Must(f => f < DateOnly.FromDateTime(DateTime.Today) && f.Year > 1900).WithMessage("Fecha de nacimiento inválida.");
        RuleFor(x => x.Sexo).Must(Es<Sexo>).WithMessage("Sexo inválido.");
        RuleFor(x => x.Telefono).NotEmpty().MaximumLength(30);
        RuleFor(x => x.Consentimiento).Equal(true).WithMessage("Se requiere el consentimiento del paciente.");

        RuleFor(x => x.Antecedentes.DiagnosticosComorbilidades).NotEmpty().WithMessage("Indica diagnósticos y comorbilidades.");
        RuleFor(x => x.Antecedentes.AyudaTecnica).Must(Es<AyudaTecnica>).WithMessage("Ayuda técnica inválida.");
        RuleFor(x => x.Antecedentes.CaidasUltimoAnio).InclusiveBetween(0, 50);
        RuleFor(x => x.Antecedentes.CaminaSinAyuda).Must(t => Tramos.Contains(t)).WithMessage("Tramo de caminata inválido.");

        RuleFor(x => x.EvaluacionFuncional.EquilibrioPiesJuntos).InclusiveBetween(0, 1);
        RuleFor(x => x.EvaluacionFuncional.EquilibrioSemitandem).InclusiveBetween(0, 1);
        RuleFor(x => x.EvaluacionFuncional.EquilibrioTandem).InclusiveBetween(0, 2);
        RuleFor(x => x.EvaluacionFuncional.Marcha4m).InclusiveBetween(0, 4);
        RuleFor(x => x.EvaluacionFuncional.LevantarseSilla).InclusiveBetween(0, 4);
        // Protocolo SPPB: cada prueba de equilibrio solo se intenta si se logró la anterior.
        RuleFor(x => x.EvaluacionFuncional).Must(e => e.EquilibrioSemitandem == 0 || e.EquilibrioPiesJuntos == 1)
            .WithMessage("No se puede puntuar semi-tándem si no logró pies juntos.");
        RuleFor(x => x.EvaluacionFuncional).Must(e => e.EquilibrioTandem == 0 || e.EquilibrioSemitandem == 1)
            .WithMessage("No se puede puntuar tándem si no logró semi-tándem.");
        RuleFor(x => x.EvaluacionFuncional.MarchaSegundos6m).GreaterThan(0).When(x => x.EvaluacionFuncional.MarchaSegundos6m.HasValue);
        RuleFor(x => x.EvaluacionFuncional.TugSegundos).GreaterThan(0).When(x => x.EvaluacionFuncional.TugSegundos.HasValue);
        RuleFor(x => x.EvaluacionFuncional.SitToStand30s).InclusiveBetween(0, 60).When(x => x.EvaluacionFuncional.SitToStand30s.HasValue);
        RuleFor(x => x.EvaluacionFuncional.EvaBasal).InclusiveBetween(0, 10).When(x => x.EvaluacionFuncional.EvaBasal.HasValue);

        RuleFor(x => x.Plan.SesionesPorSemana).InclusiveBetween(1, 5);
        RuleFor(x => x.Plan.BloqueAdicional).Must(b => Bloques.Contains(b)).WithMessage("Bloque adicional inválido.");
        RuleFor(x => x.Plan.BloqueAdicionalDescripcion).NotEmpty().When(x => x.Plan.BloqueAdicional == "Otro")
            .WithMessage("Describe el bloque adicional.");
    }

    private static bool Es<T>(string? v) where T : struct, Enum => Enum.TryParse<T>(v, true, out _);
}

public sealed class AutorizacionMedicaValidator : AbstractValidator<AutorizacionMedicaDto>
{
    private static readonly string[] Bloques = ["Ninguno", "Isometricos", "Otro"];

    public AutorizacionMedicaValidator()
    {
        RuleFor(x => x.MedicoAutoriza).NotEmpty().WithMessage("Indica quién autoriza.").MaximumLength(200);
        RuleFor(x => x.Observaciones).MaximumLength(1000);
        RuleFor(x => x.Plan.SesionesPorSemana).InclusiveBetween(1, 5);
        RuleFor(x => x.Plan.BloqueAdicional).Must(b => Bloques.Contains(b)).WithMessage("Bloque adicional inválido.");
        RuleFor(x => x.Plan.BloqueAdicionalDescripcion).NotEmpty().When(x => x.Plan.BloqueAdicional == "Otro")
            .WithMessage("Describe el bloque adicional.");
    }
}
