using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Application.Pacientes;
using NeuroAlivio.Application.Sesiones;

namespace NeuroAlivio.Api.Controllers;

/// <summary>Datos clínicos: Recepción no tiene acceso. Un Kinesiólogo (sin rol Administrador) solo ve a sus pacientes.</summary>
[ApiController, Route("api/pacientes"), Authorize(Roles = Roles.Clinicos)]
public class PacientesController(IPacienteAppService servicio, IIngresoPacienteService ingreso, ISesionAppService sesiones) : ControllerBase
{
    [HttpGet]
    public Task<PaginaDto<PacienteListadoDto>> Listar(
        [FromQuery] int pagina = 1, [FromQuery] int tamanoPagina = 20, [FromQuery] string? busqueda = null, CancellationToken ct = default)
        => servicio.ListarAsync(new ListarPacientesConsulta(pagina, tamanoPagina, busqueda), ct);

    /// <summary>Ingreso: crea paciente, antecedentes, evaluaciones y plan; devuelve el programa Vivifrail propuesto.</summary>
    [HttpPost]
    public async Task<ActionResult<IngresoResultadoDto>> Ingresar(NuevoPacienteDto dto, CancellationToken ct)
    {
        var r = await ingreso.RegistrarAsync(dto, ct);
        return CreatedAtAction(nameof(Ficha), new { id = r.PacienteId }, r);
    }

    /// <summary>Autorización médica de un paciente en espera: lo pasa a tratamiento y crea su plan.</summary>
    [HttpPost("{id:guid}/autorizacion-medica")]
    public async Task<ActionResult<IngresoResultadoDto>> Autorizar(Guid id, AutorizacionMedicaDto dto, CancellationToken ct) =>
        await ingreso.AutorizarAsync(id, dto, ct) is { } r ? r : NotFound();

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<PacienteFichaDto>> Ficha(Guid id, CancellationToken ct) =>
        await servicio.ObtenerFichaAsync(id, ct) is { } f ? f : NotFound();

    /// <summary>Contexto para «Registrar sesión»: semana, número de sesión, dosificación sugerida y ejercicios del plan.</summary>
    [HttpGet("{id:guid}/sesion/preparar")]
    public async Task<ActionResult<SesionPreparacionDto>> PrepararSesion(Guid id, CancellationToken ct) =>
        await sesiones.PrepararAsync(id, ct) is { } s ? s : NotFound();

    [HttpPut("objetivos/{objetivoId:guid}")]
    public async Task<ActionResult<ObjetivoDto>> MarcarObjetivo(Guid objetivoId, MarcarObjetivoDto dto, CancellationToken ct) =>
        await servicio.MarcarObjetivoAsync(objetivoId, dto.Logrado, ct) is { } o ? o : NotFound();
}

public sealed record MarcarObjetivoDto(bool Logrado);
