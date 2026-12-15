namespace NeuroAlivio.Application.Common;

/// <summary>Usuario autenticado de la petición actual (lo implementa la capa Api).</summary>
public interface IUsuarioActual
{
    string? Id { get; }
    string? Nombre { get; }
    string? Ip { get; }
}

public sealed record PaginaDto<T>(IReadOnlyList<T> Items, int Total, int Pagina, int TamanoPagina)
{
    public int TotalPaginas => TamanoPagina <= 0 ? 0 : (int)Math.Ceiling(Total / (double)TamanoPagina);
}

public sealed class ValidacionException(IReadOnlyDictionary<string, string[]> errores) : Exception("Errores de validación.")
{
    public IReadOnlyDictionary<string, string[]> Errores { get; } = errores;
}

public static class ValidacionExtensions
{
    public static async Task ValidarOLanzarAsync<T>(this FluentValidation.IValidator<T> validador, T instancia, CancellationToken ct)
    {
        var r = await validador.ValidateAsync(instancia, ct);
        if (!r.IsValid)
            throw new ValidacionException(r.Errors.GroupBy(e => e.PropertyName)
                .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray()));
    }
}
