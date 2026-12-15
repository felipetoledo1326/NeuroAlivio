using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.Rules;
using NeuroAlivio.Infrastructure.Persistence;

namespace NeuroAlivio.Infrastructure.Respaldo;

public sealed class RespaldoOptions
{
    public const string Seccion = "Respaldo";
    /// <summary>Carpeta (visible para el servicio de SQL Server) donde se escriben los .bak. Sin valor, el respaldo automático queda desactivado.</summary>
    public string? Carpeta { get; set; }
    public int RevisarCadaMinutos { get; set; } = 30;
    /// <summary>WITH COMPRESSION (no disponible en las ediciones Express/LocalDB).</summary>
    public bool Comprimir { get; set; }
}

/// <summary>
/// Respaldo automático: cada tanto revisa si toca según Configuración → Respaldo (diario/semanal) y ejecuta BACKUP DATABASE.
/// No borra respaldos antiguos: la retención es decisión del operador.
/// </summary>
public sealed partial class RespaldoHostedService(
    IServiceScopeFactory scopes, Microsoft.Extensions.Options.IOptions<RespaldoOptions> opciones, IReloj reloj,
    ILogger<RespaldoHostedService> log) : BackgroundService
{
    [GeneratedRegex(@"^NeuroAlivio_\d{8}_\d{6}\.bak$")]
    private static partial Regex Patron();

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var o = opciones.Value;
        if (string.IsNullOrWhiteSpace(o.Carpeta))
        {
            log.LogInformation("Respaldo automático desactivado: falta Respaldo:Carpeta.");
            return;
        }
        var cada = TimeSpan.FromMinutes(Math.Max(1, o.RevisarCadaMinutos));
        while (!ct.IsCancellationRequested)
        {
            try { await RevisarAsync(o.Carpeta, o.Comprimir, ct); }
            catch (Exception ex) when (ex is not OperationCanceledException) { log.LogError(ex, "Falló el respaldo automático."); }
            try { await Task.Delay(cada, ct); } catch (OperationCanceledException) { }
        }
    }

    /// <summary>Respalda si corresponde. Devuelve la ruta del .bak creado o null.</summary>
    public async Task<string?> RevisarAsync(string carpeta, bool comprimir, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var cfg = await scope.ServiceProvider.GetRequiredService<IConfiguracionRepository>().ObtenerAsync(ct);
        var ahora = reloj.Ahora;
        DateTimeOffset? ultimo = Directory.Exists(carpeta)
            ? Directory.EnumerateFiles(carpeta, "NeuroAlivio_*.bak").Where(f => Patron().IsMatch(Path.GetFileName(f)))
                .Select(f => (DateTimeOffset?)new DateTimeOffset(File.GetLastWriteTimeUtc(f), TimeSpan.Zero)).DefaultIfEmpty(null).Max()
            : null;
        if (!PlanificadorRespaldo.DebeRespaldar(cfg.Respaldo, ultimo, ahora)) return null;

        Directory.CreateDirectory(carpeta);
        var archivo = Path.Combine(carpeta, $"NeuroAlivio_{ZonaHoraria.ALocal(ahora):yyyyMMdd_HHmmss}.bak");
        var db = scope.ServiceProvider.GetRequiredService<NeuroAlivioDbContext>();
        var nombreDb = db.Database.GetDbConnection().Database.Replace("]", "]]");
        // La ruta va como parámetro (no se concatena) y el nombre de la base viene de la conexión, no del usuario.
        await db.Database.ExecuteSqlRawAsync($"BACKUP DATABASE [{nombreDb}] TO DISK = {{0}} WITH CHECKSUM{(comprimir ? ", COMPRESSION" : "")}", [archivo], ct);
        log.LogInformation("Respaldo creado: {Archivo}", archivo);
        return archivo;
    }
}
