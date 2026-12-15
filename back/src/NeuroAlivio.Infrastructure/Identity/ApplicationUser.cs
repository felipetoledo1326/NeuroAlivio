using Microsoft.AspNetCore.Identity;

namespace NeuroAlivio.Infrastructure.Identity;

public class ApplicationUser : IdentityUser<Guid>
{
    public string NombreCompleto { get; set; } = string.Empty;
    /// <summary>Token personal de la URL de suscripción iCal (revocable rotándolo).</summary>
    public string? IcalToken { get; set; }
}
