namespace NeuroAlivio.Infrastructure.Identity;

public sealed class JwtOptions
{
    public const string Seccion = "Jwt";
    public string Issuer { get; set; } = "NeuroAlivio";
    public string Audience { get; set; } = "NeuroAlivio.Web";
    public int ExpiraMinutos { get; set; } = 480;
    /// <summary>Clave de firma. Va en User Secrets (Jwt:Key), mínimo 32 caracteres.</summary>
    public string Key { get; set; } = string.Empty;
}
