using NeuroAlivio.Domain.Enums;
using static NeuroAlivio.Domain.Enums.BloqueEjercicio;

namespace NeuroAlivio.Infrastructure.Persistence.Configurations;

/// <summary>
/// Catálogo del programa B tomado del mockup «Registro de sesión semanal»
/// (páginas de referencia de la guía Vivifrail). Las dosis son por dosificación semanal: Mantener / Avanzar.
/// </summary>
internal static class CatalogoSemilla
{
    private const string FzMant = "2 × 10–12", FzAv = "2 × 12–15";

    public static object[] ProgramaB()
    {
        var n = 0;
        object E(BloqueEjercicio bloque, string nombre, int? pagina, string ejecucion, string mantener, string avanzar) => new
        {
            Id = SemillaIds.Guid(0xE000 + ++n), Nombre = nombre, Bloque = bloque, PaginaReferenciaVivifrail = pagina,
            ProgramasAplica = new List<ProgramaVivifrail> { ProgramaVivifrail.B },
            DescripcionEjecucion = ejecucion, DosisMantener = mantener, DosisAvanzar = avanzar, CreadoEn = SemillaIds.Fecha
        };
        return
        [
            // Bloque especializado: isométricos para tendinopatía patelar
            E(Isometrico, "Extensión isométrica de rodilla (~60°)", null, "Sentada. Rodilla en semiflexión sin bloquear, contra gravedad o resistencia suave.", "3–4 × 30 s", "4 × 30–45 s"),
            E(Isometrico, "Mini-sentadilla isométrica asistida (30°–45°)", null, "De pie con apoyo. Espalda en pared o manos en respaldo; rodillas alineadas con los pies.", "2–3 × 20 s", "3 × 20–30 s"),
            // Bloque A: fuerza y potencia
            E(Fuerza, "Flexo-extensión de brazos", 48, "Sentada, mancuernas livianas hacia los hombros sin separar codos.", FzMant, FzAv),
            E(Fuerza, "Apertura horizontal de brazos", 49, "Cinta elástica a la altura del pecho, extender codos.", FzMant, FzAv),
            E(Fuerza, "Prensión manual con pelota", 49, "Apretar progresivamente y relajar.", "2 × 12 c/mano", "2 × 12 c/mano"),
            E(Fuerza, "Extensión de rodilla sin carga", 50, "Lenta y controlada, en rango sin dolor patelar.", FzMant + " c/pierna", FzAv + " c/pierna"),
            E(Fuerza, "Pantorrillas de pie", 51, "Manos en respaldo, puntillas 3 s y bajar lento.", FzMant, FzAv),
            E(Fuerza, "Separación de cadera", 52, "Apoyada en silla, sin doblar rodilla ni inclinar tronco.", FzMant + " c/pierna", FzAv + " c/pierna"),
            E(Fuerza, "Levantarse de la silla", 53, "Con apoyabrazos si lo necesita, mantener 1 s de pie.", "2 × 8–12", "2 × 12–15"),
            // Bloque B: resistencia cardiovascular
            E(Cardiovascular, "Caminata fraccionada · parte 1", 54, "Andar 20 s, descansar 10 s junto a apoyo.", "5 veces", "5 veces"),
            E(Cardiovascular, "Caminata fraccionada · parte 2", 54, "Andar 25 s (25–30 s al avanzar), descansar 20 s.", "4–5 veces", "5–7 veces"),
            // Bloque C: equilibrio y marcha (componente E)
            E(Equilibrio, "Equilibrio punta – talón", 55, "10 s en puntas y 10 s en talones con manos en apoyo.", "2 series", "2 series"),
            E(Equilibrio, "Equilibrio monopodal", 55, "Elevar un pie con apoyo de seguridad.", "2 × 8–10 s c/pierna", "2 × 10 s c/pierna"),
            E(Equilibrio, "Caminar con pies en línea", 55, "Talón cerca de la punta del pie anterior, pausa 10 s.", "2 × 8–10 pasos", "2 × 10 pasos"),
            E(Equilibrio, "Marcha en puntas y talones", 56, "Puntillas hasta 10, pausa, talones hasta 10.", "2 series", "2 series"),
            // Bloque D: flexibilidad y vuelta a la calma
            E(Flexibilidad, "Brazos arriba", 58, "Sentada, manos entrelazadas hacia el techo.", "2 × (3 × 10 s)", "2 × (3 × 10 s)"),
            E(Flexibilidad, "Posterior de hombro", 58, "Mano al hombro contrario, empujar codo suave.", "2 × (3 × 10 s) c/lado", "2 × (3 × 10 s) c/lado"),
            E(Flexibilidad, "Cuello (rotación e inclinación)", 59, "Sentada con espalda apoyada.", "2 × (3 × 10 s) c/lado", "2 × (3 × 10 s) c/lado"),
            E(Flexibilidad, "Tobillos", 59, "Punta del pie hacia el cuerpo y luego hacia adelante.", "2 × 10", "2 × 10"),
            E(Flexibilidad, "Posterior del muslo", 60, "Borde de la silla, talón apoyado, tronco recto adelante.", "2 × (3 × 10 s) c/pierna", "2 × (3 × 10 s) c/pierna"),
        ];
    }
}
