using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Domain.Tests.ValueObjects;

public class RutTests
{
    [Theory]
    [InlineData("12.345.678-5")]
    [InlineData("12345678-5")]
    [InlineData("123456785")]
    [InlineData("11.111.111-1")]
    [InlineData("5.000.001-K")]
    [InlineData("5000001-k")]
    public void Acepta_ruts_validos(string texto) => Assert.True(Rut.TryParse(texto, out _));

    [Theory]
    [InlineData("12.345.678-9")]
    [InlineData("")]
    [InlineData(null)]
    [InlineData("abc")]
    [InlineData("1")]
    public void Rechaza_ruts_invalidos(string? texto) => Assert.False(Rut.TryParse(texto, out _));

    [Fact]
    public void Normaliza_y_formatea()
    {
        var rut = Rut.Crear("12.345.678-5");
        Assert.Equal("12345678-5", rut.Normalizado);
        Assert.Equal("12.345.678-5", rut.ToString());
    }

    [Fact]
    public void Crear_con_rut_invalido_lanza()
        => Assert.Throws<ReglaDeDominioException>(() => Rut.Crear("12.345.678-0"));
}
