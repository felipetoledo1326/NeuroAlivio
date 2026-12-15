using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

public class CatalogoEjercicio : EntidadBase
{
    public string Nombre { get; set; } = string.Empty;
    public BloqueEjercicio Bloque { get; set; }
    public int? PaginaReferenciaVivifrail { get; set; }
    public List<ProgramaVivifrail> ProgramasAplica { get; set; } = new();
    public string? DescripcionEjecucion { get; set; }
    /// <summary>Dosis cuando la dosificación de la semana es Mantener.</summary>
    public string? DosisMantener { get; set; }
    /// <summary>Dosis cuando la dosificación de la semana es Avanzar.</summary>
    public string? DosisAvanzar { get; set; }
}
