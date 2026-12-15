using NeuroAlivio.Application.Agenda;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Application.Tests;

public class PacienteAppServiceTests
{
    private sealed class RelojFijo(DateTimeOffset ahora) : IReloj { public DateTimeOffset Ahora => ahora; }

    private sealed class RepoFalso(List<Paciente> datos) : IPacienteRepository
    {
        public Task<Paciente?> ObtenerPorIdAsync(Guid id, CancellationToken ct = default) => Task.FromResult(datos.FirstOrDefault(p => p.Id == id));
        public Task AgregarAsync(Paciente paciente, CancellationToken ct = default) { datos.Add(paciente); return Task.CompletedTask; }
        public Task<Pagina<Paciente>> ListarAsync(int pagina, int tamano, string? busqueda, CancellationToken ct = default)
        {
            var q = datos.Where(p => busqueda is null || p.NombreCompleto.Contains(busqueda)).OrderBy(p => p.NombreCompleto).ToList();
            return Task.FromResult(new Pagina<Paciente>(q.Skip((pagina - 1) * tamano).Take(tamano).ToList(), q.Count, pagina, tamano));
        }
    }

    private static PacienteAppService Crear(params Paciente[] pacientes) =>
        new(new RepoFalso(pacientes.ToList()), new ListarPacientesValidator(),
            new RelojFijo(new DateTimeOffset(2026, 6, 15, 10, 0, 0, TimeSpan.FromHours(-4))));

    private static Paciente P(string nombre, int anioNac) => new()
    {
        NombreCompleto = nombre, Rut = Rut.Crear("12345678-5"), FechaNacimiento = new DateOnly(anioNac, 6, 16),
        Sexo = Sexo.Femenino, Estado = EstadoPaciente.EnTratamiento
    };

    [Fact]
    public async Task Lista_mapea_edad_y_formato_de_rut()
    {
        var r = await Crear(P("Ana Soto", 1950)).ListarAsync(new ListarPacientesConsulta());
        var dto = Assert.Single(r.Items);
        Assert.Equal(75, dto.Edad); // cumple años mañana
        Assert.Equal("12.345.678-5", dto.Rut);
        Assert.Equal("EnTratamiento", dto.Estado);
    }

    [Fact]
    public async Task Pagina_los_resultados()
    {
        var servicio = Crear(P("A", 1950), P("B", 1950), P("C", 1950));
        var r = await servicio.ListarAsync(new ListarPacientesConsulta(Pagina: 2, TamanoPagina: 2));
        Assert.Equal(3, r.Total);
        Assert.Equal(2, r.TotalPaginas);
        Assert.Single(r.Items);
    }

    [Theory]
    [InlineData(0, 20)]
    [InlineData(1, 0)]
    [InlineData(1, 101)]
    public async Task Rechaza_paginacion_invalida(int pagina, int tamano)
        => await Assert.ThrowsAsync<ValidacionException>(() => Crear().ListarAsync(new ListarPacientesConsulta(pagina, tamano)));

    [Theory]
    [InlineData("Belén Ignacia Campos Cáceres", "B.I.C.C.")]
    [InlineData("ana soto", "A.S.")]
    [InlineData(null, "")]
    public void Iniciales_no_exponen_el_nombre(string? nombre, string esperado) => Assert.Equal(esperado, Iniciales.De(nombre));
}
