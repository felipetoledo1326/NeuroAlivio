using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Application.Sesiones;

public sealed class SesionAppService(
    ISesionRepository sesiones, IPacienteRepository pacientes, IPlanTratamientoRepository planes,
    ICatalogoEjercicioRepository catalogo, IUmbralAlertaRepository umbralesRepo, IUsuarioActual usuario, IReloj reloj,
    IUnidadDeTrabajo uow, IValidator<RegistrarSesionDto> validador) : ISesionAppService
{
    public async Task<SesionResumenDto> RegistrarAsync(RegistrarSesionDto dto, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(dto, ct);

        if (dto.Id != Guid.Empty && await sesiones.ObtenerPorIdAsync(dto.Id, ct) is { } existente)
        {
            var planActual = await planes.ObtenerPorIdAsync(existente.PlanTratamientoId, ct);
            return existente.AResumen(planActual?.SemanaActual ?? existente.Semana);
        }

        // Respeta el alcance: un kinesiólogo solo registra sesiones de sus pacientes.
        var paciente = await pacientes.ObtenerFichaAsync(dto.PacienteId, usuario.AlcanceKinesiologoId, ct)
            ?? throw Extensiones.Error("pacienteId", "El paciente no existe.");
        var plan = await planes.ObtenerPorIdAsync(dto.PlanId, ct);
        if (plan is null || plan.PacienteId != paciente.Id)
            throw Extensiones.Error("planId", "El plan no existe o no pertenece al paciente.");

        var u = await Umbrales.CargarAsync(umbralesRepo, ct);
        var banderas = (dto.BanderasRojas ?? []).Select(b => Enum.Parse<BanderaRoja>(b, true)).ToList();
        // PA sobre el umbral de suspensión: bandera automática aunque no se haya marcado.
        if ((dto.SignosPre.PaSistolica > u.PaSistolica || dto.SignosPre.PaDiastolica > u.PaDiastolica) && !banderas.Contains(BanderaRoja.PresionAlta))
            banderas.Add(BanderaRoja.PresionAlta);
        banderas = banderas.Distinct().ToList();
        // Cualquier bandera roja suspende la sesión.
        var estado = banderas.Count > 0 ? EstadoSesion.Suspendida : Enum.Parse<EstadoSesion>(dto.Estado, true);

        var sesion = new Sesion
        {
            Id = dto.Id == Guid.Empty ? Guid.NewGuid() : dto.Id,
            PacienteId = dto.PacienteId, PlanTratamientoId = dto.PlanId,
            Semana = dto.Semana, NumeroSesion = dto.NumeroSesion, Fecha = dto.Fecha,
            Dosificacion = Enum.Parse<Dosificacion>(dto.Dosificacion, true),
            Pre = dto.SignosPre.ADominio(), Post = dto.SignosPost?.ADominio() ?? new SignosVitales(),
            EvaBasal = dto.EvaBasal, EvaPost = dto.EvaPost, BanderasRojas = banderas, Estado = estado,
            Observaciones = dto.Observaciones, IndicacionesDomicilio = dto.IndicacionesDomicilio,
        };
        foreach (var e in dto.Ejercicios ?? [])
            sesion.Registros.Add(new RegistroEjercicio
            {
                CatalogoEjercicioId = e.EjercicioId, DosisIndicada = e.DosisIndicada,
                Logrado = Enum.Parse<EstadoLogro>(e.Logrado, true)
            });

        if (estado == EstadoSesion.Completada && dto.AvanzaSemana == true && dto.Semana == plan.SemanaActual)
            plan.AvanzarSemana();

        await sesiones.AgregarAsync(sesion, ct);
        await uow.GuardarCambiosAsync(ct);
        return sesion.AResumen(plan.SemanaActual);
    }

    public async Task<SesionPreparacionDto?> PrepararAsync(Guid pacienteId, CancellationToken ct = default)
    {
        var p = await pacientes.ObtenerFichaAsync(pacienteId, usuario.AlcanceKinesiologoId, ct);
        var plan = p?.PlanVigente();
        if (p is null || plan is null) return null;

        var u = await Umbrales.CargarAsync(umbralesRepo, ct);
        var delPlan = p.Sesiones.Where(s => s.PlanTratamientoId == plan.Id).ToList();
        var anterior = SemanaAnterior(delPlan, plan.SemanaActual);
        var sugerida = SugeridorDosificacion.Sugerir(anterior?.Logro, u.MetaAdherencia);

        string motivo;
        if (anterior is null) motivo = "Sin datos de la semana anterior: se parte con la dosificación base.";
        else
        {
            var pct = Math.Round(anterior.Logro * 100);
            motivo = sugerida == Dosificacion.Avanzar
                ? $"En semana {anterior.Semana} completó el {pct}% de los ejercicios (meta {u.MetaAdherencia * 100:0}%): se puede avanzar la dosificación."
                : $"En semana {anterior.Semana} completó el {pct}% de los ejercicios (meta {u.MetaAdherencia * 100:0}%): se mantienen parámetros similares antes de avanzar.";
        }

        var ejercicios = await catalogo.ListarPorProgramaAsync(plan.Programa, plan.BloqueIsometricosTendinopatia, ct);
        var bloques = ejercicios.GroupBy(e => e.Bloque).OrderBy(g => g.Key).Select(g =>
        {
            var (titulo, nota) = TextosBloque(g.Key);
            return new BloquePlanDto(g.Key.ToString(), titulo, nota,
                g.Select(e => new EjercicioPlanDto(e.Id, e.Nombre, e.PaginaReferenciaVivifrail, e.DescripcionEjecucion, e.DosisMantener, e.DosisAvanzar)).ToList());
        }).ToList();

        return new SesionPreparacionDto(
            p.Id, p.NombreCompleto, p.Edad(DateOnly.FromDateTime(reloj.Ahora.DateTime)), p.Antecedente?.DiagnosticosComorbilidades,
            p.AyudaTecnica.ToString(), plan.Id, plan.Programa.ToString(), plan.ComponenteE, plan.SemanaActual, delPlan.Count + 1,
            sugerida.ToString(), motivo, anterior, Extensiones.AlertasClinicas(p.Antecedente, plan, u), bloques,
            new UmbralesSesionDto((int)u.PaSistolica, (int)u.PaDiastolica, (int)u.EvaMax));
    }

    private static SemanaAnteriorDto? SemanaAnterior(IReadOnlyList<Sesion> sesiones, int semanaActual)
    {
        var s = sesiones.Completadas().Where(x => x.Semana < semanaActual).ToList();
        if (s.Count == 0) return null;
        var semana = s.Max(x => x.Semana);
        var deSemana = s.Where(x => x.Semana == semana).OrderBy(x => x.Fecha).ToList();
        return new SemanaAnteriorDto(semana, deSemana.Average(x => x.PorcentajeLogrado),
            deSemana.First().EvaBasal, deSemana.Last().EvaPost, deSemana.LastOrDefault(x => !string.IsNullOrWhiteSpace(x.Observaciones))?.Observaciones);
    }

    private static (string Titulo, string Nota) TextosBloque(BloqueEjercicio b) => b switch
    {
        BloqueEjercicio.Isometrico => ("Bloque especializado · Isométricos tendinopatía patelar",
            "Analgesia previa a la fuerza de pierna. Dolor ≤ 3/10 y que ceda al soltar. Descanso 2 min."),
        BloqueEjercicio.Fuerza => ("Bloque A · Fuerza y potencia",
            "Descanso 2–3 min entre series. Inspirar antes del esfuerzo, espirar durante el movimiento."),
        BloqueEjercicio.Cardiovascular => ("Bloque B · Resistencia cardiovascular",
            "Ritmo de marcha habitual, sin fatiga. Mirada al frente, pasillo despejado."),
        BloqueEjercicio.Equilibrio => ("Bloque C · Equilibrio y marcha (componente E)",
            "Siempre junto a mesa, pared o barandilla, con supervisión directa. Descanso 1–3 min."),
        _ => ("Bloque D · Flexibilidad y vuelta a la calma",
            "Mantener 10 s con 5 s de pausa, tensión suave sin dolor ni rebotes."),
    };
}

internal static class SesionMappings
{
    public static SignosVitales ADominio(this SignosVitalesDto d) => new()
    { PaSistolica = d.PaSistolica, PaDiastolica = d.PaDiastolica, FrecuenciaCardiaca = d.Fc, SpO2 = d.Spo2, Borg = d.Borg };

    public static SesionResumenDto AResumen(this Sesion s, int semanaActual) =>
        new(s.Id, s.PacienteId, s.Semana, s.NumeroSesion, s.Fecha, s.Estado.ToString(), s.PorcentajeLogrado, semanaActual);
}
