using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Entities;

public class EvaluacionFuncional : EntidadClinica
{
    public const decimal DistanciaMarchaMetros = 6m;

    public Guid PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public DateOnly Fecha { get; set; }
    public TipoEvaluacion Tipo { get; set; }

    // SPPB desglosado
    public int EquilibrioPiesJuntos { get; set; }   // 0-1
    public int EquilibrioSemitandem { get; set; }   // 0-1
    public int EquilibrioTandem { get; set; }       // 0-2
    public int Marcha4m { get; set; }               // 0-4
    public int LevantarseSilla { get; set; }        // 0-4

    public decimal? MarchaSegundos6m { get; set; }
    public decimal? TugSegundos { get; set; }
    public int? SitToStand30s { get; set; }
    public int? EvaBasal { get; set; }
    public string? EvaZona { get; set; }

    // Criterios de riesgo de caídas
    public int CaidasUltimoAnio { get; set; }
    public bool Demencia { get; set; }

    public int SppbTotal => CalculoSppb.Calcular(EquilibrioPiesJuntos, EquilibrioSemitandem, EquilibrioTandem, Marcha4m, LevantarseSilla);

    public decimal? VelocidadMarchaMs =>
        MarchaSegundos6m is > 0 ? Math.Round(DistanciaMarchaMetros / MarchaSegundos6m.Value, 2) : null;

    public CriteriosRiesgoCaidas CriteriosRiesgo => new(CaidasUltimoAnio, TugSegundos, VelocidadMarchaMs, Demencia);
    public bool RiesgoCaidas => CriteriosRiesgo.HayRiesgo;
}
