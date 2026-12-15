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
}
