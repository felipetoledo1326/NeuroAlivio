using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.Entities;

public class UmbralAlerta : EntidadBase
{
    public string Clave { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public string Descripcion { get; set; } = string.Empty;

    public static class Claves
    {
        public const string PaSistolicaSuspension = "PA_SISTOLICA_SUSPENSION";
        public const string PaDiastolicaSuspension = "PA_DIASTOLICA_SUSPENSION";
        public const string EvaMaxima = "EVA_MAX";
        public const string TugSegundos = "TUG_SEGUNDOS";
        public const string VelocidadMarcha = "VM_MS";
        public const string MetaAdherenciaPorcentaje = "META_ADHERENCIA_PCT";
        public const string CaidasMinimas = "CAIDAS_MIN";
        public const string InasistenciasSeguidas = "INASISTENCIAS_SEGUIDAS";
    }
}
