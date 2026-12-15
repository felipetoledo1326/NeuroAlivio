namespace NeuroAlivio.Domain.Common;

/// <summary>Entidad base con auditoría de creación y modificación.</summary>
public abstract class EntidadBase
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTimeOffset CreadoEn { get; set; }
    public string? CreadoPor { get; set; }
    public DateTimeOffset? ModificadoEn { get; set; }
    public string? ModificadoPor { get; set; }
}

/// <summary>
/// Entidad clínica con borrado lógico. Las fichas no se eliminan físicamente:
/// se conservan un mínimo de 15 años.
/// </summary>
public abstract class EntidadClinica : EntidadBase
{
    public DateTimeOffset? EliminadoEn { get; set; }
    public string? EliminadoPor { get; set; }
    public bool Eliminado => EliminadoEn.HasValue;
}
