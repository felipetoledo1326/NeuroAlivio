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
        b.Property(x => x.MarchaSegundos6m).HasPrecision(6, 2);
        b.Property(x => x.TugSegundos).HasPrecision(6, 2);
    }
}

public class PlanTratamientoConfig : IEntityTypeConfiguration<PlanTratamiento>
{
    public void Configure(EntityTypeBuilder<PlanTratamiento> b)
    {
        b.ToTable("PlanesTratamiento");
        b.Property(x => x.Objetivos).HasMaxLength(2000);
        b.HasMany(x => x.Sesiones).WithOne(s => s.Plan).HasForeignKey(s => s.PlanTratamientoId).OnDelete(DeleteBehavior.NoAction);
    }
}

public class CatalogoEjercicioConfig : IEntityTypeConfiguration<CatalogoEjercicio>
{
    public void Configure(EntityTypeBuilder<CatalogoEjercicio> b)
    {
        b.ToTable("CatalogoEjercicios");
        b.Property(x => x.Nombre).HasMaxLength(200).IsRequired();
        b.Property(x => x.DescripcionEjecucion).HasMaxLength(2000);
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
        b.OwnsMany(x => x.Horario, h =>
        {
            h.ToTable("ConfiguracionConsulta_Horario");
            h.WithOwner().HasForeignKey("ConfiguracionConsultaId");
            h.Property<int>("Id");
            h.HasKey("Id");
        });
        b.HasData(new
        {
            Id = SemillaIds.Configuracion, Nombre = "NeuroAlivio",
            DuracionSesionSupervisadaMin = 45, DuracionReevaluacionMin = 60, DuracionEvaluacionIngresoMin = 60,
            TiempoEntrePacientesMin = 10, CreadoEn = SemillaIds.Fecha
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

internal static class CatalogoSemilla
{
    // Descripciones de ejecución genéricas; la página de referencia Vivifrail queda pendiente de completar contra la guía oficial.
    public static object[] ProgramaB()
    {
        object E(int n, string nombre, BloqueEjercicio bloque, string desc) => new
        {
            Id = SemillaIds.Guid(0xE000 + n), Nombre = nombre, Bloque = bloque,
            ProgramasAplica = new List<ProgramaVivifrail> { ProgramaVivifrail.B },
            DescripcionEjecucion = desc, CreadoEn = SemillaIds.Fecha
        };
        return
        [
            E(1, "Sentarse y levantarse de la silla", BloqueEjercicio.Fuerza, "Desde sentado, ponerse de pie y volver a sentar con control; usar brazos solo si es necesario."),
            E(2, "Elevación de talones", BloqueEjercicio.Fuerza, "De pie con apoyo, elevar talones y bajar lento."),
            E(3, "Extensión de rodilla sentado", BloqueEjercicio.Fuerza, "Sentado, extender una rodilla hasta la horizontal y bajar lento; alternar piernas."),
            E(4, "Remo con banda elástica", BloqueEjercicio.Fuerza, "Sentado, tirar de la banda hacia el abdomen juntando escápulas."),
            E(5, "Caminata progresiva con apoyo", BloqueEjercicio.Cardiovascular, "Caminar a ritmo cómodo con ayuda técnica si corresponde, aumentando minutos progresivamente."),
            E(6, "Marcha estacionaria", BloqueEjercicio.Cardiovascular, "Elevar rodillas alternando, de pie con apoyo o sentado."),
            E(7, "Apoyo semitándem", BloqueEjercicio.Equilibrio, "De pie con apoyo cercano, un pie levemente adelantado; mantener la posición."),
            E(8, "Transferencia lateral de peso", BloqueEjercicio.Equilibrio, "Pies separados, trasladar el peso de una pierna a la otra con control."),
            E(9, "Estiramiento de isquiotibiales", BloqueEjercicio.Flexibilidad, "Sentado al borde, pierna extendida y talón apoyado; inclinar tronco hasta sentir tensión."),
            E(10, "Estiramiento de pectorales", BloqueEjercicio.Flexibilidad, "Manos tras la cabeza o en marco de puerta; abrir codos hacia atrás."),
            E(11, "Estiramiento de cuádriceps", BloqueEjercicio.Flexibilidad, "De pie con apoyo, llevar talón al glúteo; mantener."),
        ];
    }
}
