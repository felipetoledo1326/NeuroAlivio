using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Infrastructure.Persistence.Interceptors;

/// <summary>
/// Rellena campos de auditoría, convierte DELETE en borrado lógico para lo clínico
/// y registra en RegistroAcceso quién modificó qué ficha y cuándo (solo nombres de campos, nunca valores).
/// </summary>
public sealed class AuditoriaInterceptor(IReloj reloj, IUsuarioActual usuario) : SaveChangesInterceptor
{
    public override InterceptionResult<int> SavingChanges(DbContextEventData eventData, InterceptionResult<int> result)
    {
        Aplicar(eventData.Context);
        return result;
    }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct = default)
    {
        Aplicar(eventData.Context);
        return ValueTask.FromResult(result);
    }

    private void Aplicar(DbContext? ctx)
    {
        if (ctx is null) return;
        var ahora = reloj.Ahora;
        var quien = usuario.Nombre ?? usuario.Id ?? "sistema";
        var registros = new List<RegistroAcceso>();

        foreach (var e in ctx.ChangeTracker.Entries().ToList())
        {
            if (e.Entity is not EntidadBase b) continue;
            AccionAcceso? accion = null;
            string? detalle = null;

            switch (e.State)
            {
                case EntityState.Added:
                    b.CreadoEn = ahora; b.CreadoPor = quien;
                    accion = AccionAcceso.Creacion;
                    break;
                case EntityState.Deleted when e.Entity is EntidadClinica c:
                    e.State = EntityState.Modified;
                    c.EliminadoEn = ahora; c.EliminadoPor = quien;
                    b.ModificadoEn = ahora; b.ModificadoPor = quien;
                    accion = AccionAcceso.Eliminacion;
                    break;
                case EntityState.Modified:
                    e.Property(nameof(EntidadBase.CreadoEn)).IsModified = false;
                    e.Property(nameof(EntidadBase.CreadoPor)).IsModified = false;
                    b.ModificadoEn = ahora; b.ModificadoPor = quien;
                    accion = AccionAcceso.Modificacion;
                    detalle = string.Join(',', e.Properties
                        .Where(p => p.IsModified && p.Metadata.Name is not (nameof(EntidadBase.ModificadoEn) or nameof(EntidadBase.ModificadoPor)))
                        .Select(p => p.Metadata.Name));
                    break;
            }

            if (accion is null || e.Entity is not EntidadClinica) continue;
            registros.Add(new RegistroAcceso
            {
                Fecha = ahora, UsuarioId = usuario.Id, UsuarioNombre = usuario.Nombre, Ip = usuario.Ip,
                Accion = accion.Value, Entidad = e.Metadata.ClrType.Name, EntidadId = b.Id,
                PacienteId = e.Entity is Paciente ? b.Id : PacienteIdDe(e), Detalle = detalle
            });
        }

        if (registros.Count > 0) ctx.Set<RegistroAcceso>().AddRange(registros);
    }

    private static Guid? PacienteIdDe(EntityEntry e) =>
        e.Metadata.FindProperty("PacienteId") is not null ? e.Property("PacienteId").CurrentValue as Guid? : null;
}
