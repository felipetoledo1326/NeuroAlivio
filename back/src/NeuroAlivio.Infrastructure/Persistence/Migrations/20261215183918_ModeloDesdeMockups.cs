using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NeuroAlivio.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ModeloDesdeMockups : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Objetivos",
                table: "PlanesTratamiento");

            migrationBuilder.AddColumn<string>(
                name: "BloqueAdicionalDescripcion",
                table: "PlanesTratamiento",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "ConsentimientoEn",
                table: "Pacientes",
                type: "datetimeoffset",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "KinesiologoId",
                table: "Pacientes",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EvaZona",
                table: "EvaluacionesFuncionales",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AccionBajaAdherencia",
                table: "ConfiguracionConsulta",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "AlertaBanderaRoja",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "AtencionDomicilio",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "AvisoAdherenciaBajaMeta",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "CalendariosConectados",
                table: "ConfiguracionConsulta",
                type: "nvarchar(400)",
                maxLength: 400,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "CierreInactividadMin",
                table: "ConfiguracionConsulta",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "ComponenteEHabilitado",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "ConservacionFichasAnios",
                table: "ConfiguracionConsulta",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "CopiarRecordatorioCuidador",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Direccion",
                table: "ConfiguracionConsulta",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DuracionCicloSemanas",
                table: "ConfiguracionConsulta",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "IsometricosHabilitados",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Modalidad",
                table: "ConfiguracionConsulta",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "NotificacionesPush",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "PrivacidadCalendario",
                table: "ConfiguracionConsulta",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ProgramasHabilitados",
                table: "ConfiguracionConsulta",
                type: "nvarchar(400)",
                maxLength: 400,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "RecordatorioPaciente",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Reevaluacion",
                table: "ConfiguracionConsulta",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "ReporteMensualMedico",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Respaldo",
                table: "ConfiguracionConsulta",
                type: "nvarchar(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "ResumenSemanal",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "SesionesPorSemanaPorDefecto",
                table: "ConfiguracionConsulta",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "SincronizarCalendario",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Telefono",
                table: "ConfiguracionConsulta",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "TrabajoSinConexion",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "VerificacionDosPasos",
                table: "ConfiguracionConsulta",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "ObjetivosTratamiento",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PlanTratamientoId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Texto = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    Logrado = table.Column<bool>(type: "bit", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ObjetivosTratamiento", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ObjetivosTratamiento_PlanesTratamiento_PlanTratamientoId",
                        column: x => x.PlanTratamientoId,
                        principalTable: "PlanesTratamiento",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.UpdateData(
                table: "ConfiguracionConsulta",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-00000000c000"),
                columns: new[] { "AccionBajaAdherencia", "AlertaBanderaRoja", "AtencionDomicilio", "AvisoAdherenciaBajaMeta", "CalendariosConectados", "CierreInactividadMin", "ComponenteEHabilitado", "ConservacionFichasAnios", "CopiarRecordatorioCuidador", "Direccion", "DuracionCicloSemanas", "IsometricosHabilitados", "Modalidad", "NotificacionesPush", "PrivacidadCalendario", "ProgramasHabilitados", "RecordatorioPaciente", "Reevaluacion", "ReporteMensualMedico", "Respaldo", "ResumenSemanal", "SesionesPorSemanaPorDefecto", "SincronizarCalendario", "Telefono", "TrabajoSinConexion", "VerificacionDosPasos" },
                values: new object[] { "SugerirMantener", true, false, true, "", 15, true, 15, true, null, 12, true, "SoloConsulta", true, "TipoEIniciales", "A,B,C1,C2,D", true, "InicioSemana6Semana12", false, "Diario", true, 2, true, null, true, false });

            migrationBuilder.CreateIndex(
                name: "IX_Pacientes_KinesiologoId",
                table: "Pacientes",
                column: "KinesiologoId");

            migrationBuilder.CreateIndex(
                name: "IX_ObjetivosTratamiento_PlanTratamientoId",
                table: "ObjetivosTratamiento",
                column: "PlanTratamientoId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ObjetivosTratamiento");

            migrationBuilder.DropIndex(
                name: "IX_Pacientes_KinesiologoId",
                table: "Pacientes");

            migrationBuilder.DropColumn(
                name: "BloqueAdicionalDescripcion",
                table: "PlanesTratamiento");

            migrationBuilder.DropColumn(
                name: "ConsentimientoEn",
                table: "Pacientes");

            migrationBuilder.DropColumn(
                name: "KinesiologoId",
                table: "Pacientes");

            migrationBuilder.DropColumn(
                name: "EvaZona",
                table: "EvaluacionesFuncionales");

            migrationBuilder.DropColumn(
                name: "AccionBajaAdherencia",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "AlertaBanderaRoja",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "AtencionDomicilio",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "AvisoAdherenciaBajaMeta",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "CalendariosConectados",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "CierreInactividadMin",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "ComponenteEHabilitado",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "ConservacionFichasAnios",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "CopiarRecordatorioCuidador",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "Direccion",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "DuracionCicloSemanas",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "IsometricosHabilitados",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "Modalidad",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "NotificacionesPush",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "PrivacidadCalendario",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "ProgramasHabilitados",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "RecordatorioPaciente",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "Reevaluacion",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "ReporteMensualMedico",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "Respaldo",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "ResumenSemanal",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "SesionesPorSemanaPorDefecto",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "SincronizarCalendario",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "Telefono",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "TrabajoSinConexion",
                table: "ConfiguracionConsulta");

            migrationBuilder.DropColumn(
                name: "VerificacionDosPasos",
                table: "ConfiguracionConsulta");

            migrationBuilder.AddColumn<string>(
                name: "Objetivos",
                table: "PlanesTratamiento",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);
        }
    }
}
