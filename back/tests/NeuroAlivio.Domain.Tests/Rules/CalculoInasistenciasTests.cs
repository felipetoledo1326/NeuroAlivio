using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Rules;

namespace NeuroAlivio.Domain.Tests.Rules;

public class CalculoInasistenciasTests
{
    private static readonly DateTimeOffset Base = new(2026, 3, 2, 10, 0, 0, TimeSpan.FromHours(-3));

    private static Cita C(int dias, EstadoConfirmacion e, TipoCita tipo = TipoCita.SesionSupervisada) =>
        new() { Tipo = tipo, Inicio = Base.AddDays(dias), Fin = Base.AddDays(dias).AddHours(1), Confirmacion = e };

    [Fact]
    public void Sin_citas_es_cero() => Assert.Equal(0, CalculoInasistencias.Seguidas([]));

    [Fact]
    public void Cuenta_las_ultimas_no_asistio_consecutivas()
        => Assert.Equal(2, CalculoInasistencias.Seguidas([
            C(0, EstadoConfirmacion.Asistio), C(2, EstadoConfirmacion.NoAsistio), C(4, EstadoConfirmacion.NoAsistio)]));

    [Fact]
    public void Una_asistencia_reciente_corta_la_racha()
        => Assert.Equal(0, CalculoInasistencias.Seguidas([
            C(0, EstadoConfirmacion.NoAsistio), C(2, EstadoConfirmacion.NoAsistio), C(4, EstadoConfirmacion.Asistio)]));

    [Fact]
    public void Ignora_el_orden_de_entrada()
        => Assert.Equal(1, CalculoInasistencias.Seguidas([
            C(4, EstadoConfirmacion.NoAsistio), C(0, EstadoConfirmacion.NoAsistio), C(2, EstadoConfirmacion.Asistio)]));

    [Fact]
    public void Canceladas_pendientes_y_bloqueos_no_cuentan_ni_cortan()
        => Assert.Equal(2, CalculoInasistencias.Seguidas([
            C(0, EstadoConfirmacion.NoAsistio), C(1, EstadoConfirmacion.Cancelada), C(2, EstadoConfirmacion.NoAsistio),
            C(3, EstadoConfirmacion.Pendiente), C(4, EstadoConfirmacion.Asistio, TipoCita.Bloqueo)]));
}
