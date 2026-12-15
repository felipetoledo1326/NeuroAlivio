using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeuroAlivio.Application.Auth;
using NeuroAlivio.Application.Reportes;

namespace NeuroAlivio.Api.Controllers;

[ApiController, Route("api/reportes"), Authorize(Roles = Roles.Clinicos)]
public class ReportesController(IReporteService servicio) : ControllerBase
{
    /// <summary>Tabla «Pacientes en programa»: asistencia, adherencia, SPPB y TUG inicial → actual.</summary>
    [HttpGet("cohorte")]
    public Task<IReadOnlyList<CohorteFilaDto>> Cohorte(CancellationToken ct) => servicio.CohorteAsync(ct);

    [HttpGet("pacientes/{id:guid}")]
    public async Task<ActionResult<ReportePacienteDto>> PorPaciente(Guid id, [FromQuery] string periodo = "todo", CancellationToken ct = default) =>
        await servicio.PorPacienteAsync(id, periodo, ct) is { } r ? r : NotFound();
}
