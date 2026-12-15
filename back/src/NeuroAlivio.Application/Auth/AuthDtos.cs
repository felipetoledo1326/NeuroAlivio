namespace NeuroAlivio.Application.Auth;

public sealed record LoginRequest(string Email, string Password);
public sealed record LoginResponse(string Token, DateTimeOffset ExpiraEn, string Nombre, string Rol, IReadOnlyList<string> Roles);

public interface IAuthService
{
    /// <returns>null si las credenciales no son válidas.</returns>
    Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default);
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
