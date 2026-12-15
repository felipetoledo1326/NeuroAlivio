using NeuroAlivio.Domain.Entities;

namespace NeuroAlivio.Application.Pacientes;

public static class PacienteMappings
{
    public static PacienteListadoDto ALista(this Paciente p, DateOnly hoy) =>
        new(p.Id, p.NombreCompleto, p.Rut.ToString(), p.FechaNacimiento, p.Edad(hoy), p.Sexo.ToString(), p.Telefono, p.Prevision, p.Estado.ToString(), p.AyudaTecnica.ToString());
}
