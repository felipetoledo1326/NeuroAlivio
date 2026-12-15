using NeuroAlivio.Application.Sesiones;

namespace NeuroAlivio.Application.Pacientes;

public sealed record ObjetivoDto(Guid Id, string Texto, bool Logrado);
public sealed record CriterioRiesgoDto(string Texto, bool Cumple);

public sealed record EvaluacionResumenDto(
    DateOnly Fecha, string Tipo, int SppbTotal, int Equilibrio, int Marcha4m, int LevantarseSilla,
    decimal? VelocidadMarchaMs, decimal? TugSegundos, int? SitToStand30s, int? EvaBasal);

public sealed record SesionFichaDto(
    Guid Id, int Semana, int NumeroSesion, DateOnly Fecha, string Estado, int? EvaBasal, int? EvaPost, decimal PorcentajeLogrado,
    SignosVitalesDto Pre, SignosVitalesDto Post, IReadOnlyDictionary<string, decimal> LogroPorBloque,
    IReadOnlyList<string> BanderasRojas, string? Observaciones, string? IndicacionesDomicilio);

public sealed record PacienteFichaDto(
    Guid Id, string NombreCompleto, string Iniciales, string Rut, int Edad, string Sexo, string AyudaTecnica, string Estado,
    string? Telefono, string? Prevision, string? MedicoTratante, string? CuidadorNombre, string? CuidadorTelefono,
    Guid? PlanId, string? Programa, bool ComponenteE, int SemanaActual, int DuracionCicloSemanas, int ProximaSesion, int? SemanaReevaluacion,
    string? Diagnosticos, string? Farmacos, bool UsaHipotensores, bool UsaPsicofarmacos, bool UsaHipoglucemiantes,
    int CaidasUltimoAnio, string CaminaSinAyuda,
    IReadOnlyList<ObjetivoDto> Objetivos, IReadOnlyList<string> Alertas,
    EvaluacionResumenDto? EvaluacionInicial, EvaluacionResumenDto? EvaluacionActual, IReadOnlyList<CriterioRiesgoDto> CriteriosRiesgo,
    IReadOnlyList<SesionFichaDto> Sesiones);
