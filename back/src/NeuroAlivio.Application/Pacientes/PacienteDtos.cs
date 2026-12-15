namespace NeuroAlivio.Application.Pacientes;

public sealed record ListarPacientesConsulta(int Pagina = 1, int TamanoPagina = 20, string? Busqueda = null);

public sealed record PacienteListadoDto(
    Guid Id, string NombreCompleto, string Rut, DateOnly FechaNacimiento, int Edad, string Sexo, string? Telefono, string? Prevision, string Estado, string AyudaTecnica);
