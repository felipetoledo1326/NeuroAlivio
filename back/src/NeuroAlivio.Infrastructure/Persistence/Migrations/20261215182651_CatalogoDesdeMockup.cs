using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace NeuroAlivio.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class CatalogoDesdeMockup : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DosisAvanzar",
                table: "CatalogoEjercicios",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DosisMantener",
                table: "CatalogoEjercicios",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e001"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre" },
                values: new object[] { "Isometrico", "Sentada. Rodilla en semiflexión sin bloquear, contra gravedad o resistencia suave.", "4 × 30–45 s", "3–4 × 30 s", "Extensión isométrica de rodilla (~60°)" });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e002"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre" },
                values: new object[] { "Isometrico", "De pie con apoyo. Espalda en pared o manos en respaldo; rodillas alineadas con los pies.", "3 × 20–30 s", "2–3 × 20 s", "Mini-sentadilla isométrica asistida (30°–45°)" });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e003"),
                columns: new[] { "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Sentada, mancuernas livianas hacia los hombros sin separar codos.", "2 × 12–15", "2 × 10–12", "Flexo-extensión de brazos", 48 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e004"),
                columns: new[] { "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Cinta elástica a la altura del pecho, extender codos.", "2 × 12–15", "2 × 10–12", "Apertura horizontal de brazos", 49 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e005"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Fuerza", "Apretar progresivamente y relajar.", "2 × 12 c/mano", "2 × 12 c/mano", "Prensión manual con pelota", 49 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e006"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Fuerza", "Lenta y controlada, en rango sin dolor patelar.", "2 × 12–15 c/pierna", "2 × 10–12 c/pierna", "Extensión de rodilla sin carga", 50 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e007"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Fuerza", "Manos en respaldo, puntillas 3 s y bajar lento.", "2 × 12–15", "2 × 10–12", "Pantorrillas de pie", 51 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e008"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Fuerza", "Apoyada en silla, sin doblar rodilla ni inclinar tronco.", "2 × 12–15 c/pierna", "2 × 10–12 c/pierna", "Separación de cadera", 52 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e009"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Fuerza", "Con apoyabrazos si lo necesita, mantener 1 s de pie.", "2 × 12–15", "2 × 8–12", "Levantarse de la silla", 53 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00a"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Cardiovascular", "Andar 20 s, descansar 10 s junto a apoyo.", "5 veces", "5 veces", "Caminata fraccionada · parte 1", 54 });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00b"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Cardiovascular", "Andar 25 s (25–30 s al avanzar), descansar 20 s.", "5–7 veces", "4–5 veces", "Caminata fraccionada · parte 2", 54 });

            migrationBuilder.InsertData(
                table: "CatalogoEjercicios",
                columns: new[] { "Id", "Bloque", "CreadoEn", "CreadoPor", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "ModificadoEn", "ModificadoPor", "Nombre", "PaginaReferenciaVivifrail", "ProgramasAplica" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-00000000e00c"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "10 s en puntas y 10 s en talones con manos en apoyo.", "2 series", "2 series", null, null, "Equilibrio punta – talón", 55, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00d"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Elevar un pie con apoyo de seguridad.", "2 × 10 s c/pierna", "2 × 8–10 s c/pierna", null, null, "Equilibrio monopodal", 55, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00e"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Talón cerca de la punta del pie anterior, pausa 10 s.", "2 × 10 pasos", "2 × 8–10 pasos", null, null, "Caminar con pies en línea", 55, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00f"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Puntillas hasta 10, pausa, talones hasta 10.", "2 series", "2 series", null, null, "Marcha en puntas y talones", 56, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e010"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentada, manos entrelazadas hacia el techo.", "2 × (3 × 10 s)", "2 × (3 × 10 s)", null, null, "Brazos arriba", 58, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e011"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Mano al hombro contrario, empujar codo suave.", "2 × (3 × 10 s) c/lado", "2 × (3 × 10 s) c/lado", null, null, "Posterior de hombro", 58, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e012"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentada con espalda apoyada.", "2 × (3 × 10 s) c/lado", "2 × (3 × 10 s) c/lado", null, null, "Cuello (rotación e inclinación)", 59, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e013"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Punta del pie hacia el cuerpo y luego hacia adelante.", "2 × 10", "2 × 10", null, null, "Tobillos", 59, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e014"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Borde de la silla, talón apoyado, tronco recto adelante.", "2 × (3 × 10 s) c/pierna", "2 × (3 × 10 s) c/pierna", null, null, "Posterior del muslo", 60, "B" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00c"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00d"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00e"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00f"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e010"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e011"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e012"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e013"));

            migrationBuilder.DeleteData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e014"));

            migrationBuilder.DropColumn(
                name: "DosisAvanzar",
                table: "CatalogoEjercicios");

            migrationBuilder.DropColumn(
                name: "DosisMantener",
                table: "CatalogoEjercicios");

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e001"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre" },
                values: new object[] { "Fuerza", "Desde sentado, ponerse de pie y volver a sentar con control; usar brazos solo si es necesario.", "Sentarse y levantarse de la silla" });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e002"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre" },
                values: new object[] { "Fuerza", "De pie con apoyo, elevar talones y bajar lento.", "Elevación de talones" });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e003"),
                columns: new[] { "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Sentado, extender una rodilla hasta la horizontal y bajar lento; alternar piernas.", "Extensión de rodilla sentado", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e004"),
                columns: new[] { "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Sentado, tirar de la banda hacia el abdomen juntando escápulas.", "Remo con banda elástica", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e005"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Cardiovascular", "Caminar a ritmo cómodo con ayuda técnica si corresponde, aumentando minutos progresivamente.", "Caminata progresiva con apoyo", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e006"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Cardiovascular", "Elevar rodillas alternando, de pie con apoyo o sentado.", "Marcha estacionaria", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e007"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Equilibrio", "De pie con apoyo cercano, un pie levemente adelantado; mantener la posición.", "Apoyo semitándem", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e008"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Equilibrio", "Pies separados, trasladar el peso de una pierna a la otra con control.", "Transferencia lateral de peso", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e009"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Flexibilidad", "Sentado al borde, pierna extendida y talón apoyado; inclinar tronco hasta sentir tensión.", "Estiramiento de isquiotibiales", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00a"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Flexibilidad", "Manos tras la cabeza o en marco de puerta; abrir codos hacia atrás.", "Estiramiento de pectorales", null });

            migrationBuilder.UpdateData(
                table: "CatalogoEjercicios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000e00b"),
                columns: new[] { "Bloque", "DescripcionEjecucion", "Nombre", "PaginaReferenciaVivifrail" },
                values: new object[] { "Flexibilidad", "De pie con apoyo, llevar talón al glúteo; mantener.", "Estiramiento de cuádriceps", null });
        }
    }
}
