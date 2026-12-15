using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Infrastructure.Persistence.Configurations;

internal static class ListaEnumConverter
{
    public static PropertyBuilder<List<T>> ComoCsv<T>(this PropertyBuilder<List<T>> pb) where T : struct, Enum
    {
        pb.HasConversion(
            l => string.Join(',', l.Select(x => x.ToString())),
            s => string.IsNullOrEmpty(s) ? new List<T>() : s.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(Enum.Parse<T>).ToList(),
            new ValueComparer<List<T>>(
                (a, b) => a!.SequenceEqual(b!),
                l => l.Aggregate(0, (h, x) => HashCode.Combine(h, x.GetHashCode())),
                l => l.ToList()));
        pb.HasMaxLength(400);
        return pb;
    }
}

public class PacienteConfig : IEntityTypeConfiguration<Paciente>
{
    public void Configure(EntityTypeBuilder<Paciente> b)
    {
        b.ToTable("Pacientes");
        b.Property(x => x.NombreCompleto).HasMaxLength(200).IsRequired();
        b.Property(x => x.Rut).HasConversion(r => r.Normalizado, s => Rut.Crear(s)).HasMaxLength(12).IsRequired();
        b.HasIndex(x => x.Rut).IsUnique().HasFilter("[EliminadoEn] IS NULL");
        b.Property(x => x.Telefono).HasMaxLength(30);
        b.Property(x => x.Prevision).HasMaxLength(60);
        b.Property(x => x.CuidadorNombre).HasMaxLength(200);
        b.Property(x => x.CuidadorTelefono).HasMaxLength(30);
        b.Property(x => x.MedicoTratante).HasMaxLength(200);
        b.Property(x => x.KinesiologoId).HasMaxLength(64);
        b.HasIndex(x => x.KinesiologoId);
        b.HasOne(x => x.Antecedente).WithOne(a => a.Paciente).HasForeignKey<AntecedenteClinico>(a => a.PacienteId);
        b.HasMany(x => x.EvaluacionesMedicas).WithOne(e => e.Paciente).HasForeignKey(e => e.PacienteId);
        b.HasMany(x => x.EvaluacionesFuncionales).WithOne(e => e.Paciente).HasForeignKey(e => e.PacienteId);
        b.HasMany(x => x.Planes).WithOne(p => p.Paciente).HasForeignKey(p => p.PacienteId);
        b.HasMany(x => x.Sesiones).WithOne(s => s.Paciente).HasForeignKey(s => s.PacienteId).OnDelete(DeleteBehavior.NoAction);
    }
}

public class AntecedenteConfig : IEntityTypeConfiguration<AntecedenteClinico>
{
    public void Configure(EntityTypeBuilder<AntecedenteClinico> b)
    {
        b.ToTable("AntecedentesClinicos");
        b.Property(x => x.DiagnosticosComorbilidades).HasMaxLength(2000);
        b.Property(x => x.Farmacos).HasMaxLength(2000);
    }
}

public class EvaluacionMedicaConfig : IEntityTypeConfiguration<EvaluacionMedicaPrevia>
{
    public void Configure(EntityTypeBuilder<EvaluacionMedicaPrevia> b)
    {
        b.ToTable("EvaluacionesMedicasPrevias");
        b.Ignore(x => x.TieneContraindicaciones);
        b.Property(x => x.Observaciones).HasMaxLength(2000);
    }
}

public class EvaluacionFuncionalConfig : IEntityTypeConfiguration<EvaluacionFuncional>
{
    public void Configure(EntityTypeBuilder<EvaluacionFuncional> b)
    {
        b.ToTable("EvaluacionesFuncionales");
        b.Ignore(x => x.SppbTotal); b.Ignore(x => x.VelocidadMarchaMs);
        b.Ignore(x => x.CriteriosRiesgo); b.Ignore(x => x.RiesgoCaidas);
        b.Property(x => x.EvaZona).HasMaxLength(200);
        b.Property(x => x.MarchaSegundos6m).HasPrecision(6, 2);
        b.Property(x => x.TugSegundos).HasPrecision(6, 2);
    }
}

public class PlanTratamientoConfig : IEntityTypeConfiguration<PlanTratamiento>
{
    public void Configure(EntityTypeBuilder<PlanTratamiento> b)
    {
        b.ToTable("PlanesTratamiento");
        b.Property(x => x.BloqueAdicionalDescripcion).HasMaxLength(300);
        b.HasMany(x => x.Objetivos).WithOne(o => o.Plan).HasForeignKey(o => o.PlanTratamientoId);
        b.HasMany(x => x.Sesiones).WithOne(s => s.Plan).HasForeignKey(s => s.PlanTratamientoId).OnDelete(DeleteBehavior.NoAction);
    }
}

public class ObjetivoTratamientoConfig : IEntityTypeConfiguration<ObjetivoTratamiento>
{
    public void Configure(EntityTypeBuilder<ObjetivoTratamiento> b)
    {
        b.ToTable("ObjetivosTratamiento");
        b.Property(x => x.Texto).HasMaxLength(300).IsRequired();
    }
}

public class CatalogoEjercicioConfig : IEntityTypeConfiguration<CatalogoEjercicio>
{
    public void Configure(EntityTypeBuilder<CatalogoEjercicio> b)
    {
        b.ToTable("CatalogoEjercicios");
        b.Property(x => x.Nombre).HasMaxLength(200).IsRequired();
        b.Property(x => x.DescripcionEjecucion).HasMaxLength(2000);
        b.Property(x => x.DosisMantener).HasMaxLength(100);
        b.Property(x => x.DosisAvanzar).HasMaxLength(100);
        b.Property(x => x.ProgramasAplica).ComoCsv();
        b.HasData(CatalogoSemilla.ProgramaB());
    }
}

public class SesionConfig : IEntityTypeConfiguration<Sesion>
{
    public void Configure(EntityTypeBuilder<Sesion> b)
    {
        b.ToTable("Sesiones");
        b.Ignore(x => x.PorcentajeLogrado);
        b.OwnsOne(x => x.Pre);
        b.OwnsOne(x => x.Post);
        b.Property(x => x.BanderasRojas).ComoCsv();
        b.Property(x => x.Observaciones).HasMaxLength(2000);
        b.Property(x => x.IndicacionesDomicilio).HasMaxLength(2000);
        b.HasMany(x => x.Registros).WithOne(r => r.Sesion).HasForeignKey(r => r.SesionId);
        b.HasIndex(x => new { x.PacienteId, x.Fecha });
    }
}

public class RegistroEjercicioConfig : IEntityTypeConfiguration<RegistroEjercicio>
{
    public void Configure(EntityTypeBuilder<RegistroEjercicio> b)
    {
        b.ToTable("RegistrosEjercicio");
        b.Property(x => x.DosisIndicada).HasMaxLength(200);
        b.HasOne(x => x.Ejercicio).WithMany().HasForeignKey(x => x.CatalogoEjercicioId).OnDelete(DeleteBehavior.NoAction);
    }
}

public class CitaConfig : IEntityTypeConfiguration<Cita>
{
    public void Configure(EntityTypeBuilder<Cita> b)
    {
        b.ToTable("Citas");
        b.Property(x => x.Notas).HasMaxLength(500);
        b.HasOne(x => x.Paciente).WithMany().HasForeignKey(x => x.PacienteId).OnDelete(DeleteBehavior.NoAction);
        b.HasIndex(x => x.Inicio);
    }
}

public class ConfiguracionConsultaConfig : IEntityTypeConfiguration<ConfiguracionConsulta>
{
    public void Configure(EntityTypeBuilder<ConfiguracionConsulta> b)
    {
        b.ToTable("ConfiguracionConsulta");
        b.Property(x => x.Nombre).HasMaxLength(100).IsRequired();
        b.Property(x => x.ProfesionalResponsable).HasMaxLength(200);
        b.Property(x => x.RegistroSuperintendenciaSalud).HasMaxLength(60);
        b.Property(x => x.Telefono).HasMaxLength(30);
        b.Property(x => x.Direccion).HasMaxLength(300);
        b.Property(x => x.ProgramasHabilitados).ComoCsv();
        b.Property(x => x.CalendariosConectados).ComoCsv();
        b.OwnsMany(x => x.Horario, h =>
        {
            h.ToTable("ConfiguracionConsulta_Horario");
            h.WithOwner().HasForeignKey("ConfiguracionConsultaId");
            h.Property<int>("Id");
            h.HasKey("Id");
        });
        b.HasData(new
        {
            Id = SemillaIds.Configuracion, Nombre = "NeuroAlivio", Modalidad = ModalidadAtencion.SoloConsulta,
            DuracionSesionSupervisadaMin = 45, DuracionReevaluacionMin = 60, DuracionEvaluacionIngresoMin = 60,
            TiempoEntrePacientesMin = 10, SesionesPorSemanaPorDefecto = 2, DuracionCicloSemanas = 12,
            Reevaluacion = PlanReevaluacion.InicioSemana6Semana12, AccionBajaAdherencia = AccionBajaAdherencia.SugerirMantener,
            ProgramasHabilitados = new List<ProgramaVivifrail> { ProgramaVivifrail.A, ProgramaVivifrail.B, ProgramaVivifrail.C1, ProgramaVivifrail.C2, ProgramaVivifrail.D },
            ComponenteEHabilitado = true, IsometricosHabilitados = true, AtencionDomicilio = false,
            RecordatorioPaciente = true, CopiarRecordatorioCuidador = true, AlertaBanderaRoja = true, AvisoAdherenciaBajaMeta = true,
            ResumenSemanal = true, ReporteMensualMedico = false, NotificacionesPush = true, TrabajoSinConexion = true,
            SincronizarCalendario = true, CalendariosConectados = new List<ProveedorCalendario>(),
            PrivacidadCalendario = PrivacidadCalendario.TipoEIniciales, VerificacionDosPasos = false,
            CierreInactividadMin = 15, ConservacionFichasAnios = 15, Respaldo = FrecuenciaRespaldo.Diario,
            CreadoEn = SemillaIds.Fecha
        });
    }
}

public class UmbralAlertaConfig : IEntityTypeConfiguration<UmbralAlerta>
{
    public void Configure(EntityTypeBuilder<UmbralAlerta> b)
    {
        b.ToTable("UmbralesAlerta");
        b.Property(x => x.Clave).HasMaxLength(60).IsRequired();
        b.Property(x => x.Descripcion).HasMaxLength(300);
        b.HasIndex(x => x.Clave).IsUnique();
        b.HasData(
            U(1, UmbralAlerta.Claves.PaSistolicaSuspension, 180, "PA sistólica (mmHg) a partir de la cual se suspende la sesión"),
            U(2, UmbralAlerta.Claves.PaDiastolicaSuspension, 100, "PA diastólica (mmHg) a partir de la cual se suspende la sesión"),
            U(3, UmbralAlerta.Claves.EvaMaxima, 3, "EVA máxima tolerada (0-10)"),
            U(4, UmbralAlerta.Claves.TugSegundos, 20, "TUG (segundos) sobre el cual hay riesgo de caídas"),
            U(5, UmbralAlerta.Claves.VelocidadMarcha, 0.8m, "Velocidad de marcha (m/s) bajo la cual hay riesgo de caídas"),
            U(6, UmbralAlerta.Claves.MetaAdherenciaPorcentaje, 80, "Meta de adherencia (%)"),
            U(7, UmbralAlerta.Claves.CaidasMinimas, 2, "Caídas en el último año que marcan riesgo"),
            U(8, UmbralAlerta.Claves.InasistenciasSeguidas, 2, "Inasistencias seguidas que generan alerta"));
    }

    private static object U(int n, string clave, decimal valor, string desc) =>
        new { Id = SemillaIds.Guid(0xA000 + n), Clave = clave, Valor = valor, Descripcion = desc, CreadoEn = SemillaIds.Fecha };
}

public class RegistroAccesoConfig : IEntityTypeConfiguration<RegistroAcceso>
{
    public void Configure(EntityTypeBuilder<RegistroAcceso> b)
    {
        b.ToTable("RegistrosAcceso");
        b.Property(x => x.Entidad).HasMaxLength(100).IsRequired();
        b.Property(x => x.UsuarioNombre).HasMaxLength(200);
        b.Property(x => x.Detalle).HasMaxLength(1000);
        b.Property(x => x.Ip).HasMaxLength(64);
        b.HasIndex(x => x.PacienteId);
        b.HasIndex(x => x.Fecha);
    }
}

internal static class SemillaIds
{
    public static readonly DateTimeOffset Fecha = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    public static readonly Guid Configuracion = Guid(0xC000);
    public static Guid Guid(int n) => new($"00000000-0000-0000-0000-{n:X12}");
}
