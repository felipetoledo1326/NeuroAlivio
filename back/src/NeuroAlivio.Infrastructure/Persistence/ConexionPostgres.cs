using Npgsql;

namespace NeuroAlivio.Infrastructure.Persistence;

public static class ConexionPostgres
{
    /// <summary>
    /// Acepta la cadena en formato Npgsql o la URI que entrega Supabase (<c>postgresql://usuario:clave@host:5432/postgres</c>)
    /// y devuelve siempre una cadena Npgsql, exigiendo SSL.
    /// </summary>
    public static string Normalizar(string cadena)
    {
        if (!cadena.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) && !cadena.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
            return cadena;
        var uri = new Uri(cadena);
        var credenciales = uri.UserInfo.Split(':', 2);
        return new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = uri.AbsolutePath.Trim('/') is { Length: > 0 } db ? db : "postgres",
            Username = Uri.UnescapeDataString(credenciales[0]),
            Password = credenciales.Length > 1 ? Uri.UnescapeDataString(credenciales[1]) : null,
            SslMode = SslMode.Require,
        }.ConnectionString;
    }
}
