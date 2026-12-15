using System.Linq.Expressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Infrastructure.Identity;

namespace NeuroAlivio.Infrastructure.Persistence;

public class NeuroAlivioDbContext(DbContextOptions<NeuroAlivioDbContext> options)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options), IUnidadDeTrabajo
{
    public DbSet<Paciente> Pacientes => Set<Paciente>();
    public DbSet<AntecedenteClinico> Antecedentes => Set<AntecedenteClinico>();
    public DbSet<EvaluacionMedicaPrevia> EvaluacionesMedicas => Set<EvaluacionMedicaPrevia>();
    public DbSet<EvaluacionFuncional> EvaluacionesFuncionales => Set<EvaluacionFuncional>();
    public DbSet<PlanTratamiento> Planes => Set<PlanTratamiento>();
    public DbSet<CatalogoEjercicio> CatalogoEjercicios => Set<CatalogoEjercicio>();
    public DbSet<Sesion> Sesiones => Set<Sesion>();
    public DbSet<RegistroEjercicio> RegistrosEjercicio => Set<RegistroEjercicio>();
    public DbSet<Cita> Citas => Set<Cita>();
    public DbSet<ConfiguracionConsulta> Configuraciones => Set<ConfiguracionConsulta>();
    public DbSet<UmbralAlerta> Umbrales => Set<UmbralAlerta>();
    public DbSet<RegistroAcceso> RegistrosAcceso => Set<RegistroAcceso>();

    Task<int> IUnidadDeTrabajo.GuardarCambiosAsync(CancellationToken ct) => SaveChangesAsync(ct);

    protected override void ConfigureConventions(ModelConfigurationBuilder b)
    {
        b.Properties<Enum>().HaveConversion<string>().HaveMaxLength(40);
        b.Properties<decimal>().HavePrecision(18, 2);
    }

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);
        b.ApplyConfigurationsFromAssembly(typeof(NeuroAlivioDbContext).Assembly);

        // Borrado lógico: las fichas clínicas eliminadas nunca se devuelven en consultas normales.
        foreach (var tipo in b.Model.GetEntityTypes().Where(t => typeof(EntidadClinica).IsAssignableFrom(t.ClrType)))
        {
            var p = Expression.Parameter(tipo.ClrType, "e");
            var cuerpo = Expression.Equal(
                Expression.Property(p, nameof(EntidadClinica.EliminadoEn)),
                Expression.Constant(null, typeof(DateTimeOffset?)));
            b.Entity(tipo.ClrType).HasQueryFilter(Expression.Lambda(cuerpo, p));
        }
    }
}
