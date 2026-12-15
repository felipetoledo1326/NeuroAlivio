using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Domain.Entities;

public class RegistroEjercicio : EntidadClinica
{
    public Guid SesionId { get; set; }
    public Sesion? Sesion { get; set; }
    public Guid CatalogoEjercicioId { get; set; }
    public CatalogoEjercicio? Ejercicio { get; set; }
    public string? DosisIndicada { get; set; }
    public EstadoLogro Logrado { get; set; } = EstadoLogro.NoRealizado;
}
