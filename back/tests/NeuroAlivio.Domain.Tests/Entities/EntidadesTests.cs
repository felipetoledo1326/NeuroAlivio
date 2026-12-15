using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Domain.Tests.Entities;

public class EntidadesTests
{
    [Fact]
    public void Contraindicacion_deja_al_paciente_EnEspera()
    {
        var p = new Paciente { Rut = Rut.Crear("12345678-5"), Estado = EstadoPaciente.EnTratamiento };
        p.AplicarEvaluacionMedica(new EvaluacionMedicaPrevia { Sincope = true });
        Assert.Equal(EstadoPaciente.EnEspera, p.Estado);
    }

    [Fact]
    public void Sin_contraindicaciones_no_cambia_el_estado()
    {
        var p = new Paciente { Rut = Rut.Crear("12345678-5"), Estado = EstadoPaciente.EnTratamiento };
        p.AplicarEvaluacionMedica(new EvaluacionMedicaPrevia());
        Assert.Equal(EstadoPaciente.EnTratamiento, p.Estado);
    }

    [Fact]
    public void Autorizacion_medica_pasa_de_espera_a_tratamiento_y_conserva_el_historial()
    {
        var p = new Paciente { Rut = Rut.Crear("12345678-5"), Estado = EstadoPaciente.EnEspera };
        p.EvaluacionesMedicas.Add(new EvaluacionMedicaPrevia { Sincope = true });
        p.AutorizarMedicamente(new EvaluacionMedicaPrevia());
        Assert.Equal(EstadoPaciente.EnTratamiento, p.Estado);
        Assert.Equal(2, p.EvaluacionesMedicas.Count);
    }

    [Fact]
    public void Autorizacion_medica_rechaza_contraindicaciones_o_estado_distinto_de_espera()
    {
        var espera = new Paciente { Rut = Rut.Crear("12345678-5"), Estado = EstadoPaciente.EnEspera };
        Assert.Throws<InvalidOperationException>(() => espera.AutorizarMedicamente(new EvaluacionMedicaPrevia { Sincope = true }));
        var tratando = new Paciente { Rut = Rut.Crear("12345678-5"), Estado = EstadoPaciente.EnTratamiento };
        Assert.Throws<InvalidOperationException>(() => tratando.AutorizarMedicamente(new EvaluacionMedicaPrevia()));
    }

    [Fact]
    public void Velocidad_de_marcha_es_6_metros_sobre_segundos()
        => Assert.Equal(0.75m, new EvaluacionFuncional { MarchaSegundos6m = 8m }.VelocidadMarchaMs);

    [Fact]
    public void Sesion_calcula_porcentaje_logrado()
    {
        var s = new Sesion();
        s.Registros.Add(new RegistroEjercicio { Logrado = EstadoLogro.Completo });
        s.Registros.Add(new RegistroEjercicio { Logrado = EstadoLogro.NoRealizado });
        Assert.Equal(0.5m, s.PorcentajeLogrado);
    }
}
