namespace NeuroAlivio.Domain.Common;

public sealed record Pagina<T>(IReadOnlyList<T> Items, int Total, int NumeroPagina, int TamanoPagina);
