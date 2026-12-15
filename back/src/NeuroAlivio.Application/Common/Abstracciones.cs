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
