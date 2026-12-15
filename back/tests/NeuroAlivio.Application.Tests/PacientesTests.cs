using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;

namespace NeuroAlivio.Application.Tests;

public class PacientesTests
{
    private static PacienteAppService Servicio(Mundo m) => new(m.PacienteRepo, new ListarPacientesValidator(), m.Reloj, m.Usuario,
        m.ConfigRepo, m.UmbralRepo, m.PlanRepo, m.Uow);

    [Fact]
    public async Task Lista_mapea_edad_y_formato_de_rut()
    {
        var m = new Mundo(); m.NuevoPaciente();
        var r = await Servicio(m).ListarAsync(new ListarPacientesConsulta());
        var dto = Assert.Single(r.Items);
        Assert.Equal(78, dto.Edad); // nació el 1-may-1948; hoy 15-dic-2026
        Assert.Equal("12.345.678-5", dto.Rut);
        Assert.Equal("EnTratamiento", dto.Estado);
    }

    [Theory]
    [InlineData(0, 20)] [InlineData(1, 0)] [InlineData(1, 101)]
    public async Task Rechaza_paginacion_invalida(int pagina, int tamano)
        => await Assert.ThrowsAsync<ValidacionException>(() => Servicio(new Mundo()).ListarAsync(new ListarPacientesConsulta(pagina, tamano)));

    [Fact]
    public async Task Kinesiologo_sin_rol_admin_solo_ve_sus_pacientes()
    {
        var m = new Mundo();
        m.Usuario.EsAdministrador = false; m.Usuario.Id = "kine-1";
        var propio = m.NuevoPaciente("Ana", "12345678-5", kine: "kine-1");
        var ajeno = m.NuevoPaciente("Beto", "11111111-1", kine: "kine-2");
        var s = Servicio(m);
        Assert.Single((await s.ListarAsync(new ListarPacientesConsulta())).Items);
        Assert.NotNull(await s.ObtenerFichaAsync(propio.Id));
        Assert.Null(await s.ObtenerFichaAsync(ajeno.Id));
    }

    [Fact]
    public async Task Administrador_ve_todos()
    {
        var m = new Mundo();
        m.NuevoPaciente("Ana", "12345678-5", kine: "kine-1"); m.NuevoPaciente("Beto", "11111111-1", kine: "kine-2");
        Assert.Equal(2, (await Servicio(m).ListarAsync(new ListarPacientesConsulta())).Total);
    }

    [Fact]
    public async Task Ficha_incluye_alertas_clinicas_siguiente_sesion_y_reevaluacion()
    {
        var m = new Mundo();
        var p = m.NuevoPaciente(semana: 4);
        p.Antecedente!.UsaHipotensores = true;
        p.Planes.First().BloqueIsometricosTendinopatia = true;
        m.NuevaSesion(p, 4, 7, [EstadoLogro.Completo]);
        var f = (await Servicio(m).ObtenerFichaAsync(p.Id))!;
        Assert.Equal("B", f.Programa);
        Assert.True(f.ComponenteE);
        Assert.Equal(2, f.ProximaSesion);          // ya hay 1 sesión en el plan
        Assert.Equal(6, f.SemanaReevaluacion);     // semana 4 → próxima reevaluación en la 6
        Assert.Contains(f.Alertas, a => a.Contains("hipotensores"));
        Assert.Contains(f.Alertas, a => a.Contains("Tendinopatía"));
    }

    [Fact]
    public async Task Marcar_objetivo_actualiza_solo_si_hay_acceso()
    {
        var m = new Mundo();
        m.Usuario.EsAdministrador = false; m.Usuario.Id = "kine-1";
        var p = m.NuevoPaciente(kine: "kine-2");
        var obj = new ObjetivoTratamiento { Texto = "Caminar" };
        p.Planes.First().Objetivos.Add(obj);
        Assert.Null(await Servicio(m).MarcarObjetivoAsync(obj.Id, true));
        Assert.False(obj.Logrado);
        m.Usuario.EsAdministrador = true;
        Assert.True((await Servicio(m).MarcarObjetivoAsync(obj.Id, true))!.Logrado);
    }

    [Theory]
    [InlineData("Belén Ignacia Campos Cáceres", "B.I.C.C.")] [InlineData("ana soto", "A.S.")] [InlineData(null, "")]
    public void Iniciales_no_exponen_el_nombre(string? nombre, string esperado) => Assert.Equal(esperado, Iniciales.De(nombre));
}
