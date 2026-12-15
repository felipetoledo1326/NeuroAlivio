namespace NeuroAlivio.Application.Auth;

/// <param name="Codigo">Código de 6 dígitos de la app autenticadora (o un código de recuperación), si la verificación en dos pasos está activa.</param>
public sealed record LoginRequest(string Email, string Password, string? Codigo = null);

/// <summary>
/// Con la verificación en dos pasos activa, el login puede quedar incompleto (sin token):
/// <c>RequiereCodigo</c> (falta el código) o <c>RequiereConfiguracion2Fa</c> (el usuario aún no configura su app autenticadora).
/// </summary>
public sealed record LoginResponse(
    string Token, DateTimeOffset ExpiraEn, string Nombre, string Rol, IReadOnlyList<string> Roles,
    bool RequiereCodigo = false, bool RequiereConfiguracion2Fa = false)
{
    public static LoginResponse Incompleto(bool requiereCodigo, bool requiereConfiguracion) =>
        new("", default, "", "", [], requiereCodigo, requiereConfiguracion);
}

public sealed record Preparar2FaRequest(string Email, string Password);
public sealed record Activar2FaRequest(string Email, string Password, string Codigo);
/// <summary>Clave en base32 y URI <c>otpauth://</c> (para generar el QR) de la app autenticadora.</summary>
public sealed record Configuracion2FaDto(string Clave, string UriOtpauth);
/// <summary>Al activar: sesión iniciada y códigos de recuperación (se muestran una sola vez).</summary>
public sealed record Activar2FaResponse(LoginResponse Login, IReadOnlyList<string> CodigosRecuperacion);

public interface IAuthService
{
    /// <returns>null si las credenciales (o el código) no son válidos.</returns>
    Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default);
    /// <summary>Genera una clave nueva para configurar la app autenticadora. null si las credenciales no son válidas.</summary>
    Task<Configuracion2FaDto?> Preparar2FaAsync(Preparar2FaRequest request, CancellationToken ct = default);
    /// <summary>Verifica el primer código, activa la verificación y entrega códigos de recuperación. null si algo no es válido.</summary>
    Task<Activar2FaResponse?> Activar2FaAsync(Activar2FaRequest request, CancellationToken ct = default);
}

public static class Roles
{
    public const string Administrador = "Administrador";
    public const string Kinesiologo = "Kinesiologo";
    public const string Recepcion = "Recepcion";
    public static readonly string[] Todos = [Administrador, Kinesiologo, Recepcion];

    /// <summary>Roles con acceso a datos clínicos. Recepción nunca los tiene.</summary>
    public const string Clinicos = Administrador + "," + Kinesiologo;
}
