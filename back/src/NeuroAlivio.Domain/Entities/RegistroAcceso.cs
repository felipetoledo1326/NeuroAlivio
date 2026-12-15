using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

/// <summary>Auditoría: quién abrió o modificó qué ficha y cuándo. Solo se agrega, nunca se modifica.</summary>
public class RegistroAcceso
{
    public long Id { get; set; }
    public DateTimeOffset Fecha { get; set; }
    public string? UsuarioId { get; set; }
    public string? UsuarioNombre { get; set; }
    public AccionAcceso Accion { get; set; }
    public string Entidad { get; set; } = string.Empty;
    public Guid EntidadId { get; set; }
    public Guid? PacienteId { get; set; }
    public string? Detalle { get; set; }
    public string? Ip { get; set; }
}
