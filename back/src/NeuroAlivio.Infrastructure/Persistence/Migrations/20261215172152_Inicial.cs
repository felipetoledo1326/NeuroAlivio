using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace NeuroAlivio.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AspNetRoles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUsers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    NombreCompleto = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UserName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedUserName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedEmail = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    EmailConfirmed = table.Column<bool>(type: "bit", nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    SecurityStamp = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PhoneNumberConfirmed = table.Column<bool>(type: "bit", nullable: false),
                    TwoFactorEnabled = table.Column<bool>(type: "bit", nullable: false),
                    LockoutEnd = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    LockoutEnabled = table.Column<bool>(type: "bit", nullable: false),
                    AccessFailedCount = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUsers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CatalogoEjercicios",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Nombre = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Bloque = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    PaginaReferenciaVivifrail = table.Column<int>(type: "int", nullable: true),
                    ProgramasAplica = table.Column<string>(type: "nvarchar(400)", maxLength: 400, nullable: false),
                    DescripcionEjecucion = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CatalogoEjercicios", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ConfiguracionConsulta",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Nombre = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ProfesionalResponsable = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    RegistroSuperintendenciaSalud = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: true),
                    DuracionSesionSupervisadaMin = table.Column<int>(type: "int", nullable: false),
                    DuracionReevaluacionMin = table.Column<int>(type: "int", nullable: false),
                    DuracionEvaluacionIngresoMin = table.Column<int>(type: "int", nullable: false),
                    TiempoEntrePacientesMin = table.Column<int>(type: "int", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConfiguracionConsulta", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Pacientes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    NombreCompleto = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Rut = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    FechaNacimiento = table.Column<DateOnly>(type: "date", nullable: false),
                    Sexo = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Telefono = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    Prevision = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: true),
                    CuidadorNombre = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CuidadorTelefono = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    MedicoTratante = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    AyudaTecnica = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Estado = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pacientes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RegistrosAcceso",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Fecha = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    UsuarioId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    UsuarioNombre = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Accion = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Entidad = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    EntidadId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Detalle = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    Ip = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RegistrosAcceso", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "UmbralesAlerta",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Clave = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Valor = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Descripcion = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UmbralesAlerta", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetRoleClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RoleId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClaimType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ClaimValue = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoleClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetRoleClaims_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ClaimType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ClaimValue = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetUserClaims_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserLogins",
                columns: table => new
                {
                    LoginProvider = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProviderKey = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProviderDisplayName = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserLogins", x => new { x.LoginProvider, x.ProviderKey });
                    table.ForeignKey(
                        name: "FK_AspNetUserLogins_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserRoles",
                columns: table => new
                {
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RoleId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserRoles", x => new { x.UserId, x.RoleId });
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserTokens",
                columns: table => new
                {
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LoginProvider = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Value = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserTokens", x => new { x.UserId, x.LoginProvider, x.Name });
                    table.ForeignKey(
                        name: "FK_AspNetUserTokens_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ConfiguracionConsulta_Horario",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Dia = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Apertura = table.Column<TimeOnly>(type: "time", nullable: false),
                    Cierre = table.Column<TimeOnly>(type: "time", nullable: false),
                    ConfiguracionConsultaId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConfiguracionConsulta_Horario", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ConfiguracionConsulta_Horario_ConfiguracionConsulta_ConfiguracionConsultaId",
                        column: x => x.ConfiguracionConsultaId,
                        principalTable: "ConfiguracionConsulta",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AntecedentesClinicos",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DiagnosticosComorbilidades = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Farmacos = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    UsaHipotensores = table.Column<bool>(type: "bit", nullable: false),
                    UsaPsicofarmacos = table.Column<bool>(type: "bit", nullable: false),
                    UsaHipoglucemiantes = table.Column<bool>(type: "bit", nullable: false),
                    CaidasUltimoAnio = table.Column<int>(type: "int", nullable: false),
                    MinutosCaminaSinAyuda = table.Column<int>(type: "int", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AntecedentesClinicos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AntecedentesClinicos_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Citas",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Tipo = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Inicio = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    Fin = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    Confirmacion = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    RecordatorioWhatsApp = table.Column<bool>(type: "bit", nullable: false),
                    AvisarCuidador = table.Column<bool>(type: "bit", nullable: false),
                    RepetirSemanalHastaFinCiclo = table.Column<bool>(type: "bit", nullable: false),
                    SincronizarCalendario = table.Column<bool>(type: "bit", nullable: false),
                    Notas = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Citas", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Citas_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "EvaluacionesFuncionales",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                    Tipo = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    EquilibrioPiesJuntos = table.Column<int>(type: "int", nullable: false),
                    EquilibrioSemitandem = table.Column<int>(type: "int", nullable: false),
                    EquilibrioTandem = table.Column<int>(type: "int", nullable: false),
                    Marcha4m = table.Column<int>(type: "int", nullable: false),
                    LevantarseSilla = table.Column<int>(type: "int", nullable: false),
                    MarchaSegundos6m = table.Column<decimal>(type: "decimal(6,2)", precision: 6, scale: 2, nullable: true),
                    TugSegundos = table.Column<decimal>(type: "decimal(6,2)", precision: 6, scale: 2, nullable: true),
                    SitToStand30s = table.Column<int>(type: "int", nullable: true),
                    EvaBasal = table.Column<int>(type: "int", nullable: true),
                    CaidasUltimoAnio = table.Column<int>(type: "int", nullable: false),
                    Demencia = table.Column<bool>(type: "bit", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EvaluacionesFuncionales", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EvaluacionesFuncionales_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "EvaluacionesMedicasPrevias",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                    DolorToracico = table.Column<bool>(type: "bit", nullable: false),
                    Sincope = table.Column<bool>(type: "bit", nullable: false),
                    PerdidaPesoMayor10Porciento = table.Column<bool>(type: "bit", nullable: false),
                    EnfermedadOsteoarticular = table.Column<bool>(type: "bit", nullable: false),
                    HtaNoControlada = table.Column<bool>(type: "bit", nullable: false),
                    FracturaReciente = table.Column<bool>(type: "bit", nullable: false),
                    Observaciones = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EvaluacionesMedicasPrevias", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EvaluacionesMedicasPrevias_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PlanesTratamiento",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Programa = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    ComponenteE = table.Column<bool>(type: "bit", nullable: false),
                    DuracionCicloSemanas = table.Column<int>(type: "int", nullable: false),
                    SesionesSupervisadasPorSemana = table.Column<int>(type: "int", nullable: false),
                    SemanaActual = table.Column<int>(type: "int", nullable: false),
                    BloqueIsometricosTendinopatia = table.Column<bool>(type: "bit", nullable: false),
                    Objetivos = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    FechaInicio = table.Column<DateOnly>(type: "date", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlanesTratamiento", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlanesTratamiento_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Sesiones",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PlanTratamientoId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Semana = table.Column<int>(type: "int", nullable: false),
                    NumeroSesion = table.Column<int>(type: "int", nullable: false),
                    Fecha = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    Dosificacion = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Pre_PaSistolica = table.Column<int>(type: "int", nullable: true),
                    Pre_PaDiastolica = table.Column<int>(type: "int", nullable: true),
                    Pre_FrecuenciaCardiaca = table.Column<int>(type: "int", nullable: true),
                    Pre_SpO2 = table.Column<int>(type: "int", nullable: true),
                    Pre_Borg = table.Column<int>(type: "int", nullable: true),
                    Post_PaSistolica = table.Column<int>(type: "int", nullable: true),
                    Post_PaDiastolica = table.Column<int>(type: "int", nullable: true),
                    Post_FrecuenciaCardiaca = table.Column<int>(type: "int", nullable: true),
                    Post_SpO2 = table.Column<int>(type: "int", nullable: true),
                    Post_Borg = table.Column<int>(type: "int", nullable: true),
                    EvaBasal = table.Column<int>(type: "int", nullable: true),
                    EvaPost = table.Column<int>(type: "int", nullable: true),
                    BanderasRojas = table.Column<string>(type: "nvarchar(400)", maxLength: 400, nullable: false),
                    Estado = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Observaciones = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    IndicacionesDomicilio = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sesiones", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Sesiones_Pacientes_PacienteId",
                        column: x => x.PacienteId,
                        principalTable: "Pacientes",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Sesiones_PlanesTratamiento_PlanTratamientoId",
                        column: x => x.PlanTratamientoId,
                        principalTable: "PlanesTratamiento",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "RegistrosEjercicio",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SesionId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CatalogoEjercicioId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DosisIndicada = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Logrado = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    ModificadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    EliminadoPor = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RegistrosEjercicio", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RegistrosEjercicio_CatalogoEjercicios_CatalogoEjercicioId",
                        column: x => x.CatalogoEjercicioId,
                        principalTable: "CatalogoEjercicios",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_RegistrosEjercicio_Sesiones_SesionId",
                        column: x => x.SesionId,
                        principalTable: "Sesiones",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "CatalogoEjercicios",
                columns: new[] { "Id", "Bloque", "CreadoEn", "CreadoPor", "DescripcionEjecucion", "ModificadoEn", "ModificadoPor", "Nombre", "PaginaReferenciaVivifrail", "ProgramasAplica" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-00000000e001"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Desde sentado, ponerse de pie y volver a sentar con control; usar brazos solo si es necesario.", null, null, "Sentarse y levantarse de la silla", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e002"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "De pie con apoyo, elevar talones y bajar lento.", null, null, "Elevación de talones", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e003"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentado, extender una rodilla hasta la horizontal y bajar lento; alternar piernas.", null, null, "Extensión de rodilla sentado", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e004"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentado, tirar de la banda hacia el abdomen juntando escápulas.", null, null, "Remo con banda elástica", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e005"), "Cardiovascular", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Caminar a ritmo cómodo con ayuda técnica si corresponde, aumentando minutos progresivamente.", null, null, "Caminata progresiva con apoyo", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e006"), "Cardiovascular", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Elevar rodillas alternando, de pie con apoyo o sentado.", null, null, "Marcha estacionaria", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e007"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "De pie con apoyo cercano, un pie levemente adelantado; mantener la posición.", null, null, "Apoyo semitándem", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e008"), "Equilibrio", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Pies separados, trasladar el peso de una pierna a la otra con control.", null, null, "Transferencia lateral de peso", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e009"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentado al borde, pierna extendida y talón apoyado; inclinar tronco hasta sentir tensión.", null, null, "Estiramiento de isquiotibiales", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00a"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Manos tras la cabeza o en marco de puerta; abrir codos hacia atrás.", null, null, "Estiramiento de pectorales", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00b"), "Flexibilidad", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "De pie con apoyo, llevar talón al glúteo; mantener.", null, null, "Estiramiento de cuádriceps", null, "B" }
                });

            migrationBuilder.InsertData(
                table: "ConfiguracionConsulta",
                columns: new[] { "Id", "CreadoEn", "CreadoPor", "DuracionEvaluacionIngresoMin", "DuracionReevaluacionMin", "DuracionSesionSupervisadaMin", "ModificadoEn", "ModificadoPor", "Nombre", "ProfesionalResponsable", "RegistroSuperintendenciaSalud", "TiempoEntrePacientesMin" },
                values: new object[] { new Guid("00000000-0000-0000-0000-00000000c000"), new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, 60, 60, 45, null, null, "NeuroAlivio", null, null, 10 });

            migrationBuilder.InsertData(
                table: "UmbralesAlerta",
                columns: new[] { "Id", "Clave", "CreadoEn", "CreadoPor", "Descripcion", "ModificadoEn", "ModificadoPor", "Valor" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-00000000a001"), "PA_SISTOLICA_SUSPENSION", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "PA sistólica (mmHg) a partir de la cual se suspende la sesión", null, null, 180m },
                    { new Guid("00000000-0000-0000-0000-00000000a002"), "PA_DIASTOLICA_SUSPENSION", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "PA diastólica (mmHg) a partir de la cual se suspende la sesión", null, null, 100m },
                    { new Guid("00000000-0000-0000-0000-00000000a003"), "EVA_MAX", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "EVA máxima tolerada (0-10)", null, null, 3m },
                    { new Guid("00000000-0000-0000-0000-00000000a004"), "TUG_SEGUNDOS", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "TUG (segundos) sobre el cual hay riesgo de caídas", null, null, 20m },
                    { new Guid("00000000-0000-0000-0000-00000000a005"), "VM_MS", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Velocidad de marcha (m/s) bajo la cual hay riesgo de caídas", null, null, 0.8m },
                    { new Guid("00000000-0000-0000-0000-00000000a006"), "META_ADHERENCIA_PCT", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Meta de adherencia (%)", null, null, 80m },
                    { new Guid("00000000-0000-0000-0000-00000000a007"), "CAIDAS_MIN", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Caídas en el último año que marcan riesgo", null, null, 2m },
                    { new Guid("00000000-0000-0000-0000-00000000a008"), "INASISTENCIAS_SEGUIDAS", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Inasistencias seguidas que generan alerta", null, null, 2m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AntecedentesClinicos_PacienteId",
                table: "AntecedentesClinicos",
                column: "PacienteId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AspNetRoleClaims_RoleId",
                table: "AspNetRoleClaims",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "RoleNameIndex",
                table: "AspNetRoles",
                column: "NormalizedName",
                unique: true,
                filter: "[NormalizedName] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserClaims_UserId",
                table: "AspNetUserClaims",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserLogins_UserId",
                table: "AspNetUserLogins",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserRoles_RoleId",
                table: "AspNetUserRoles",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "EmailIndex",
                table: "AspNetUsers",
                column: "NormalizedEmail");

            migrationBuilder.CreateIndex(
                name: "UserNameIndex",
                table: "AspNetUsers",
                column: "NormalizedUserName",
                unique: true,
                filter: "[NormalizedUserName] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Citas_Inicio",
                table: "Citas",
                column: "Inicio");

            migrationBuilder.CreateIndex(
                name: "IX_Citas_PacienteId",
                table: "Citas",
                column: "PacienteId");

            migrationBuilder.CreateIndex(
                name: "IX_ConfiguracionConsulta_Horario_ConfiguracionConsultaId",
                table: "ConfiguracionConsulta_Horario",
                column: "ConfiguracionConsultaId");

            migrationBuilder.CreateIndex(
                name: "IX_EvaluacionesFuncionales_PacienteId",
                table: "EvaluacionesFuncionales",
                column: "PacienteId");

            migrationBuilder.CreateIndex(
                name: "IX_EvaluacionesMedicasPrevias_PacienteId",
                table: "EvaluacionesMedicasPrevias",
                column: "PacienteId");

            migrationBuilder.CreateIndex(
                name: "IX_Pacientes_Rut",
                table: "Pacientes",
                column: "Rut",
                unique: true,
                filter: "[EliminadoEn] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_PlanesTratamiento_PacienteId",
                table: "PlanesTratamiento",
                column: "PacienteId");

            migrationBuilder.CreateIndex(
                name: "IX_RegistrosAcceso_Fecha",
                table: "RegistrosAcceso",
                column: "Fecha");

            migrationBuilder.CreateIndex(
                name: "IX_RegistrosAcceso_PacienteId",
                table: "RegistrosAcceso",
                column: "PacienteId");

            migrationBuilder.CreateIndex(
                name: "IX_RegistrosEjercicio_CatalogoEjercicioId",
                table: "RegistrosEjercicio",
                column: "CatalogoEjercicioId");

            migrationBuilder.CreateIndex(
                name: "IX_RegistrosEjercicio_SesionId",
                table: "RegistrosEjercicio",
                column: "SesionId");

            migrationBuilder.CreateIndex(
                name: "IX_Sesiones_PacienteId_Fecha",
                table: "Sesiones",
                columns: new[] { "PacienteId", "Fecha" });

            migrationBuilder.CreateIndex(
                name: "IX_Sesiones_PlanTratamientoId",
                table: "Sesiones",
                column: "PlanTratamientoId");

            migrationBuilder.CreateIndex(
                name: "IX_UmbralesAlerta_Clave",
                table: "UmbralesAlerta",
                column: "Clave",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AntecedentesClinicos");

            migrationBuilder.DropTable(
                name: "AspNetRoleClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserLogins");

            migrationBuilder.DropTable(
                name: "AspNetUserRoles");

            migrationBuilder.DropTable(
                name: "AspNetUserTokens");

            migrationBuilder.DropTable(
                name: "Citas");

            migrationBuilder.DropTable(
                name: "ConfiguracionConsulta_Horario");

            migrationBuilder.DropTable(
                name: "EvaluacionesFuncionales");

            migrationBuilder.DropTable(
                name: "EvaluacionesMedicasPrevias");

            migrationBuilder.DropTable(
                name: "RegistrosAcceso");

            migrationBuilder.DropTable(
                name: "RegistrosEjercicio");

            migrationBuilder.DropTable(
                name: "UmbralesAlerta");

            migrationBuilder.DropTable(
                name: "AspNetRoles");

            migrationBuilder.DropTable(
                name: "AspNetUsers");

            migrationBuilder.DropTable(
                name: "ConfiguracionConsulta");

            migrationBuilder.DropTable(
                name: "CatalogoEjercicios");

            migrationBuilder.DropTable(
                name: "Sesiones");

            migrationBuilder.DropTable(
                name: "PlanesTratamiento");

            migrationBuilder.DropTable(
                name: "Pacientes");
        }
    }
}
