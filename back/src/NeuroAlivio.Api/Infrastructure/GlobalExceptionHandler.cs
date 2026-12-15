using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Api.Infrastructure;

/// <summary>Manejo global de errores: siempre responde ProblemDetails y nunca filtra detalles internos.</summary>
public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        ProblemDetails problema;
        switch (ex)
        {
            case ValidacionException v:
                problema = new ValidationProblemDetails(v.Errores.ToDictionary(k => k.Key, k => k.Value))
                { Status = 400, Title = "Errores de validación" };
                break;
            case ReglaDeDominioException r:
                problema = new ProblemDetails { Status = 422, Title = "Regla de dominio incumplida", Detail = r.Message };
                break;
            default:
                log.LogError(ex, "Error no controlado en {Ruta}", ctx.Request.Path);
                problema = new ProblemDetails { Status = 500, Title = "Error interno del servidor" };
                break;
        }
        problema.Instance = ctx.Request.Path;
        ctx.Response.StatusCode = problema.Status!.Value;
        // Tipo en tiempo de ejecución: con ProblemDetails estático se perdería la propiedad Errors de ValidationProblemDetails.
        await ctx.Response.WriteAsJsonAsync(problema, problema.GetType(), cancellationToken: ct);
        return true;
    }
}
