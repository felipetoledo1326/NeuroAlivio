using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace NeuroAlivio.Migrations.Postgres.Migrations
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUsers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    NombreCompleto = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    IcalToken = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    UserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedUserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    Email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedEmail = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    EmailConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                    PasswordHash = table.Column<string>(type: "text", nullable: true),
                    SecurityStamp = table.Column<string>(type: "text", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "text", nullable: true),
                    PhoneNumber = table.Column<string>(type: "text", nullable: true),
                    PhoneNumberConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                    TwoFactorEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    LockoutEnd = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    LockoutEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    AccessFailedCount = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUsers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CatalogoEjercicios",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nombre = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Bloque = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    PaginaReferenciaVivifrail = table.Column<int>(type: "integer", nullable: true),
                    ProgramasAplica = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                    DescripcionEjecucion = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    DosisMantener = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    DosisAvanzar = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CatalogoEjercicios", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ConfiguracionConsulta",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nombre = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ProfesionalResponsable = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    RegistroSuperintendenciaSalud = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                    Telefono = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    Direccion = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    Modalidad = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    DuracionSesionSupervisadaMin = table.Column<int>(type: "integer", nullable: false),
                    DuracionReevaluacionMin = table.Column<int>(type: "integer", nullable: false),
                    DuracionEvaluacionIngresoMin = table.Column<int>(type: "integer", nullable: false),
                    TiempoEntrePacientesMin = table.Column<int>(type: "integer", nullable: false),
                    SesionesPorSemanaPorDefecto = table.Column<int>(type: "integer", nullable: false),
                    DuracionCicloSemanas = table.Column<int>(type: "integer", nullable: false),
                    Reevaluacion = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    AccionBajaAdherencia = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    ProgramasHabilitados = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                    ComponenteEHabilitado = table.Column<bool>(type: "boolean", nullable: false),
                    IsometricosHabilitados = table.Column<bool>(type: "boolean", nullable: false),
                    AtencionDomicilio = table.Column<bool>(type: "boolean", nullable: false),
                    RecordatorioPaciente = table.Column<bool>(type: "boolean", nullable: false),
                    CopiarRecordatorioCuidador = table.Column<bool>(type: "boolean", nullable: false),
                    AlertaBanderaRoja = table.Column<bool>(type: "boolean", nullable: false),
                    AvisoAdherenciaBajaMeta = table.Column<bool>(type: "boolean", nullable: false),
                    ResumenSemanal = table.Column<bool>(type: "boolean", nullable: false),
                    ReporteMensualMedico = table.Column<bool>(type: "boolean", nullable: false),
                    NotificacionesPush = table.Column<bool>(type: "boolean", nullable: false),
                    TrabajoSinConexion = table.Column<bool>(type: "boolean", nullable: false),
                    SincronizarCalendario = table.Column<bool>(type: "boolean", nullable: false),
                    CalendariosConectados = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                    PrivacidadCalendario = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    VerificacionDosPasos = table.Column<bool>(type: "boolean", nullable: false),
                    CierreInactividadMin = table.Column<int>(type: "integer", nullable: false),
                    ConservacionFichasAnios = table.Column<int>(type: "integer", nullable: false),
                    Respaldo = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConfiguracionConsulta", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Pacientes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    NombreCompleto = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Rut = table.Column<string>(type: "character varying(12)", maxLength: 12, nullable: false),
                    FechaNacimiento = table.Column<DateOnly>(type: "date", nullable: false),
                    Sexo = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Telefono = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    Prevision = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                    CuidadorNombre = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    CuidadorTelefono = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    MedicoTratante = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    AyudaTecnica = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Estado = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    ConsentimientoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    KinesiologoId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Fecha = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UsuarioId = table.Column<string>(type: "text", nullable: true),
                    UsuarioNombre = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Accion = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Entidad = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    EntidadId = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: true),
                    Detalle = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    Ip = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RegistrosAcceso", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "UmbralesAlerta",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Clave = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    Valor = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    Descripcion = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UmbralesAlerta", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetRoleClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoleId = table.Column<Guid>(type: "uuid", nullable: false),
                    ClaimType = table.Column<string>(type: "text", nullable: true),
                    ClaimValue = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    ClaimType = table.Column<string>(type: "text", nullable: true),
                    ClaimValue = table.Column<string>(type: "text", nullable: true)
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
                    LoginProvider = table.Column<string>(type: "text", nullable: false),
                    ProviderKey = table.Column<string>(type: "text", nullable: false),
                    ProviderDisplayName = table.Column<string>(type: "text", nullable: true),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false)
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
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    RoleId = table.Column<Guid>(type: "uuid", nullable: false)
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
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    LoginProvider = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Value = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Dia = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Apertura = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    Cierre = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    ConfiguracionConsultaId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ConfiguracionConsulta_Horario", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ConfiguracionConsulta_Horario_ConfiguracionConsulta_Configu~",
                        column: x => x.ConfiguracionConsultaId,
                        principalTable: "ConfiguracionConsulta",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AntecedentesClinicos",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: false),
                    DiagnosticosComorbilidades = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    Farmacos = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    UsaHipotensores = table.Column<bool>(type: "boolean", nullable: false),
                    UsaPsicofarmacos = table.Column<bool>(type: "boolean", nullable: false),
                    UsaHipoglucemiantes = table.Column<bool>(type: "boolean", nullable: false),
                    CaidasUltimoAnio = table.Column<int>(type: "integer", nullable: false),
                    MinutosCaminaSinAyuda = table.Column<int>(type: "integer", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: true),
                    Tipo = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Inicio = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Fin = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Confirmacion = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    RecordatorioWhatsApp = table.Column<bool>(type: "boolean", nullable: false),
                    AvisarCuidador = table.Column<bool>(type: "boolean", nullable: false),
                    RepetirSemanalHastaFinCiclo = table.Column<bool>(type: "boolean", nullable: false),
                    SincronizarCalendario = table.Column<bool>(type: "boolean", nullable: false),
                    Notas = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: false),
                    Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                    Tipo = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    EquilibrioPiesJuntos = table.Column<int>(type: "integer", nullable: false),
                    EquilibrioSemitandem = table.Column<int>(type: "integer", nullable: false),
                    EquilibrioTandem = table.Column<int>(type: "integer", nullable: false),
                    Marcha4m = table.Column<int>(type: "integer", nullable: false),
                    LevantarseSilla = table.Column<int>(type: "integer", nullable: false),
                    MarchaSegundos6m = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: true),
                    TugSegundos = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: true),
                    SitToStand30s = table.Column<int>(type: "integer", nullable: true),
                    EvaBasal = table.Column<int>(type: "integer", nullable: true),
                    EvaZona = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    CaidasUltimoAnio = table.Column<int>(type: "integer", nullable: false),
                    Demencia = table.Column<bool>(type: "boolean", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: false),
                    Fecha = table.Column<DateOnly>(type: "date", nullable: false),
                    DolorToracico = table.Column<bool>(type: "boolean", nullable: false),
                    Sincope = table.Column<bool>(type: "boolean", nullable: false),
                    PerdidaPesoMayor10Porciento = table.Column<bool>(type: "boolean", nullable: false),
                    EnfermedadOsteoarticular = table.Column<bool>(type: "boolean", nullable: false),
                    HtaNoControlada = table.Column<bool>(type: "boolean", nullable: false),
                    FracturaReciente = table.Column<bool>(type: "boolean", nullable: false),
                    Observaciones = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: false),
                    Programa = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    ComponenteE = table.Column<bool>(type: "boolean", nullable: false),
                    DuracionCicloSemanas = table.Column<int>(type: "integer", nullable: false),
                    SesionesSupervisadasPorSemana = table.Column<int>(type: "integer", nullable: false),
                    SemanaActual = table.Column<int>(type: "integer", nullable: false),
                    BloqueIsometricosTendinopatia = table.Column<bool>(type: "boolean", nullable: false),
                    BloqueAdicionalDescripcion = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    FechaInicio = table.Column<DateOnly>(type: "date", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                name: "ObjetivosTratamiento",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PlanTratamientoId = table.Column<Guid>(type: "uuid", nullable: false),
                    Texto = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    Logrado = table.Column<bool>(type: "boolean", nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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

            migrationBuilder.CreateTable(
                name: "Sesiones",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PacienteId = table.Column<Guid>(type: "uuid", nullable: false),
                    PlanTratamientoId = table.Column<Guid>(type: "uuid", nullable: false),
                    Semana = table.Column<int>(type: "integer", nullable: false),
                    NumeroSesion = table.Column<int>(type: "integer", nullable: false),
                    Fecha = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Dosificacion = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Pre_PaSistolica = table.Column<int>(type: "integer", nullable: true),
                    Pre_PaDiastolica = table.Column<int>(type: "integer", nullable: true),
                    Pre_FrecuenciaCardiaca = table.Column<int>(type: "integer", nullable: true),
                    Pre_SpO2 = table.Column<int>(type: "integer", nullable: true),
                    Pre_Borg = table.Column<int>(type: "integer", nullable: true),
                    Post_PaSistolica = table.Column<int>(type: "integer", nullable: true),
                    Post_PaDiastolica = table.Column<int>(type: "integer", nullable: true),
                    Post_FrecuenciaCardiaca = table.Column<int>(type: "integer", nullable: true),
                    Post_SpO2 = table.Column<int>(type: "integer", nullable: true),
                    Post_Borg = table.Column<int>(type: "integer", nullable: true),
                    EvaBasal = table.Column<int>(type: "integer", nullable: true),
                    EvaPost = table.Column<int>(type: "integer", nullable: true),
                    BanderasRojas = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                    Estado = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Observaciones = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    IndicacionesDomicilio = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SesionId = table.Column<Guid>(type: "uuid", nullable: false),
                    CatalogoEjercicioId = table.Column<Guid>(type: "uuid", nullable: false),
                    DosisIndicada = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Logrado = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    CreadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreadoPor = table.Column<string>(type: "text", nullable: true),
                    ModificadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ModificadoPor = table.Column<string>(type: "text", nullable: true),
                    EliminadoEn = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    EliminadoPor = table.Column<string>(type: "text", nullable: true)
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
                columns: new[] { "Id", "Bloque", "CreadoEn", "CreadoPor", "DescripcionEjecucion", "DosisAvanzar", "DosisMantener", "ModificadoEn", "ModificadoPor", "Nombre", "PaginaReferenciaVivifrail", "ProgramasAplica" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-00000000e001"), "Isometrico", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentada. Rodilla en semiflexión sin bloquear, contra gravedad o resistencia suave.", "4 × 30–45 s", "3–4 × 30 s", null, null, "Extensión isométrica de rodilla (~60°)", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e002"), "Isometrico", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "De pie con apoyo. Espalda en pared o manos en respaldo; rodillas alineadas con los pies.", "3 × 20–30 s", "2–3 × 20 s", null, null, "Mini-sentadilla isométrica asistida (30°–45°)", null, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e003"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Sentada, mancuernas livianas hacia los hombros sin separar codos.", "2 × 12–15", "2 × 10–12", null, null, "Flexo-extensión de brazos", 48, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e004"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Cinta elástica a la altura del pecho, extender codos.", "2 × 12–15", "2 × 10–12", null, null, "Apertura horizontal de brazos", 49, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e005"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Apretar progresivamente y relajar.", "2 × 12 c/mano", "2 × 12 c/mano", null, null, "Prensión manual con pelota", 49, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e006"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Lenta y controlada, en rango sin dolor patelar.", "2 × 12–15 c/pierna", "2 × 10–12 c/pierna", null, null, "Extensión de rodilla sin carga", 50, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e007"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Manos en respaldo, puntillas 3 s y bajar lento.", "2 × 12–15", "2 × 10–12", null, null, "Pantorrillas de pie", 51, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e008"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Apoyada en silla, sin doblar rodilla ni inclinar tronco.", "2 × 12–15 c/pierna", "2 × 10–12 c/pierna", null, null, "Separación de cadera", 52, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e009"), "Fuerza", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Con apoyabrazos si lo necesita, mantener 1 s de pie.", "2 × 12–15", "2 × 8–12", null, null, "Levantarse de la silla", 53, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00a"), "Cardiovascular", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Andar 20 s, descansar 10 s junto a apoyo.", "5 veces", "5 veces", null, null, "Caminata fraccionada · parte 1", 54, "B" },
                    { new Guid("00000000-0000-0000-0000-00000000e00b"), "Cardiovascular", new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, "Andar 25 s (25–30 s al avanzar), descansar 20 s.", "5–7 veces", "4–5 veces", null, null, "Caminata fraccionada · parte 2", 54, "B" },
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

            migrationBuilder.InsertData(
                table: "ConfiguracionConsulta",
                columns: new[] { "Id", "AccionBajaAdherencia", "AlertaBanderaRoja", "AtencionDomicilio", "AvisoAdherenciaBajaMeta", "CalendariosConectados", "CierreInactividadMin", "ComponenteEHabilitado", "ConservacionFichasAnios", "CopiarRecordatorioCuidador", "CreadoEn", "CreadoPor", "Direccion", "DuracionCicloSemanas", "DuracionEvaluacionIngresoMin", "DuracionReevaluacionMin", "DuracionSesionSupervisadaMin", "IsometricosHabilitados", "Modalidad", "ModificadoEn", "ModificadoPor", "Nombre", "NotificacionesPush", "PrivacidadCalendario", "ProfesionalResponsable", "ProgramasHabilitados", "RecordatorioPaciente", "Reevaluacion", "RegistroSuperintendenciaSalud", "ReporteMensualMedico", "Respaldo", "ResumenSemanal", "SesionesPorSemanaPorDefecto", "SincronizarCalendario", "Telefono", "TiempoEntrePacientesMin", "TrabajoSinConexion", "VerificacionDosPasos" },
                values: new object[] { new Guid("00000000-0000-0000-0000-00000000c000"), "SugerirMantener", true, false, true, "", 15, true, 15, true, new DateTimeOffset(new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)), null, null, 12, 60, 60, 45, true, "SoloConsulta", null, null, "NeuroAlivio", true, "TipoEIniciales", null, "A,B,C1,C2,D", true, "InicioSemana6Semana12", null, false, "Diario", true, 2, true, null, 10, true, false });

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
                unique: true);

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
                name: "IX_AspNetUsers_IcalToken",
                table: "AspNetUsers",
                column: "IcalToken",
                unique: true,
                filter: "\"IcalToken\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "UserNameIndex",
                table: "AspNetUsers",
                column: "NormalizedUserName",
                unique: true);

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
                name: "IX_ObjetivosTratamiento_PlanTratamientoId",
                table: "ObjetivosTratamiento",
                column: "PlanTratamientoId");

            migrationBuilder.CreateIndex(
                name: "IX_Pacientes_KinesiologoId",
                table: "Pacientes",
                column: "KinesiologoId");

            migrationBuilder.CreateIndex(
                name: "IX_Pacientes_Rut",
                table: "Pacientes",
                column: "Rut",
                unique: true,
                filter: "\"EliminadoEn\" IS NULL");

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
                name: "ObjetivosTratamiento");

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
