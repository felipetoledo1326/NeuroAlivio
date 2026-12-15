using Microsoft.AspNetCore.Identity;

namespace NeuroAlivio.Infrastructure.Identity;

public class ApplicationUser : IdentityUser<Guid>
{
    public string NombreCompleto { get; set; } = string.Empty;
}
