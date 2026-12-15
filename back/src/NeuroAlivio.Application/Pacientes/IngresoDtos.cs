namespace NeuroAlivio.Application.Pacientes;

public sealed record AntecedentesIngresoDto(
    string DiagnosticosComorbilidades, string? Farmacos, bool UsaHipotensores, bool UsaPsicofarmacos, bool UsaHipoglucemiantes,
    string AyudaTecnica, int CaidasUltimoAnio, string CaminaSinAyuda);

public sealed record EvaluacionMedicaIngresoDto(
    bool DolorToracico, bool Sincope, bool PerdidaPeso, bool EnfermedadOsteoarticular, bool HtaNoControlada, bool FracturaReciente,
    string? Observaciones);

public sealed record EvaluacionFuncionalIngresoDto(
    int EquilibrioPiesJuntos, int EquilibrioSemitandem, int EquilibrioTandem, int Marcha4m, int LevantarseSilla,
    decimal? MarchaSegundos6m, decimal? TugSegundos, int? SitToStand30s, int? EvaBasal, string? EvaZona, bool Demencia);

public sealed record PlanIngresoDto(
    DateOnly FechaInicio, int SesionesPorSemana, string BloqueAdicional, string? BloqueAdicionalDescripcion, List<string>? Objetivos);

public sealed record NuevoPacienteDto(
    string NombreCompleto, string Rut, DateOnly FechaNacimiento, string Sexo, string Telefono, string? Prevision,
    string? CuidadorNombre, string? CuidadorTelefono, string? MedicoTratante,
    AntecedentesIngresoDto Antecedentes, EvaluacionMedicaIngresoDto EvaluacionMedica,
    EvaluacionFuncionalIngresoDto EvaluacionFuncional, PlanIngresoDto Plan, bool Consentimiento);

/// <summary>Programa propuesto por el clasificador. El plan solo se crea si no hay contraindicaciones.</summary>
public sealed record IngresoResultadoDto(
    Guid PacienteId, Guid? PlanId, string Estado, int SppbTotal, string Programa, bool ComponenteE, string? Motivo);

/// <summary>Autorización médica de un paciente que quedó en espera: quién autoriza y el plan a iniciar.</summary>
public sealed record AutorizacionMedicaDto(string MedicoAutoriza, string? Observaciones, PlanIngresoDto Plan);

public interface IIngresoPacienteService
{
    Task<IngresoResultadoDto?> AutorizarAsync(Guid pacienteId, AutorizacionMedicaDto dto, CancellationToken ct = default);
    Task<IngresoResultadoDto> RegistrarAsync(NuevoPacienteDto dto, CancellationToken ct = default);
}
