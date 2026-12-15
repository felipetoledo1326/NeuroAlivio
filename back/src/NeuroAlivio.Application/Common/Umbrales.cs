using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Repositories;

namespace NeuroAlivio.Application.Common;

/// <summary>Umbrales de alerta vigentes (tabla UmbralAlerta) con valores por defecto si falta alguno.</summary>
public sealed record Umbrales(
    decimal PaSistolica, decimal PaDiastolica, decimal EvaMax, decimal TugSegundos, decimal VelocidadMarchaMs,
    decimal MetaAdherencia, int Caidas, int Inasistencias)
{
    public static readonly Umbrales PorDefecto = new(180, 100, 3, 20, 0.8m, 0.8m, 2, 2);

    public static async Task<Umbrales> CargarAsync(IUmbralAlertaRepository repo, CancellationToken ct)
    {
        var d = (await repo.ListarAsync(ct)).ToDictionary(u => u.Clave, u => u.Valor);
        decimal V(string k, decimal def) => d.TryGetValue(k, out var v) ? v : def;
        var p = PorDefecto;
        return new Umbrales(
            V(UmbralAlerta.Claves.PaSistolicaSuspension, p.PaSistolica), V(UmbralAlerta.Claves.PaDiastolicaSuspension, p.PaDiastolica),
            V(UmbralAlerta.Claves.EvaMaxima, p.EvaMax), V(UmbralAlerta.Claves.TugSegundos, p.TugSegundos),
            V(UmbralAlerta.Claves.VelocidadMarcha, p.VelocidadMarchaMs),
            V(UmbralAlerta.Claves.MetaAdherenciaPorcentaje, p.MetaAdherencia * 100) / 100m,
            (int)V(UmbralAlerta.Claves.CaidasMinimas, p.Caidas), (int)V(UmbralAlerta.Claves.InasistenciasSeguidas, p.Inasistencias));
    }
}
