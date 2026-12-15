using FluentValidation;
using NeuroAlivio.Application.Common;
using NeuroAlivio.Domain.Common;
using NeuroAlivio.Domain.Entities;
using NeuroAlivio.Domain.Enums;
using NeuroAlivio.Domain.Repositories;
using NeuroAlivio.Domain.Rules;
using NeuroAlivio.Domain.ValueObjects;

namespace NeuroAlivio.Application.Pacientes;

/// <summary>
/// Ingreso de un paciente: ficha, antecedentes, evaluación médica previa, evaluación funcional (SPPB) y plan.
/// Si la evaluación médica tiene contraindicaciones el paciente queda EnEspera y no se crea plan.
/// </summary>
public sealed class IngresoPacienteService(
    IPacienteRepository pacientes, IConfiguracionRepository configuracion, IUnidadDeTrabajo uow,
    IValidator<NuevoPacienteDto> validador, IUsuarioActual usuario, IReloj reloj) : IIngresoPacienteService
{
    public async Task<IngresoResultadoDto> RegistrarAsync(NuevoPacienteDto dto, CancellationToken ct = default)
    {
        await validador.ValidarOLanzarAsync(dto, ct);
        var rut = Rut.Crear(dto.Rut);
        if (await pacientes.ExistePorRutAsync(rut.Normalizado, ct)) throw Extensiones.Error("rut", "Ya existe un paciente con ese RUT.");

        var ahora = reloj.Ahora;
        var hoy = DateOnly.FromDateTime(ahora.DateTime);
        var cfg = await configuracion.ObtenerAsync(ct);
        var a = dto.Antecedentes; var m = dto.EvaluacionMedica; var f = dto.EvaluacionFuncional;

        var paciente = new Paciente
        {
            NombreCompleto = dto.NombreCompleto.Trim(), Rut = rut, FechaNacimiento = dto.FechaNacimiento,
            Sexo = Enum.Parse<Sexo>(dto.Sexo, true), Telefono = dto.Telefono, Prevision = dto.Prevision,
            CuidadorNombre = dto.CuidadorNombre, CuidadorTelefono = dto.CuidadorTelefono, MedicoTratante = dto.MedicoTratante,
            AyudaTecnica = Enum.Parse<AyudaTecnica>(a.AyudaTecnica, true), ConsentimientoEn = ahora, KinesiologoId = usuario.Id,
            Estado = EstadoPaciente.EnTratamiento,
        };
        paciente.Antecedente = new AntecedenteClinico
        {
            DiagnosticosComorbilidades = a.DiagnosticosComorbilidades, Farmacos = a.Farmacos,
            UsaHipotensores = a.UsaHipotensores, UsaPsicofarmacos = a.UsaPsicofarmacos, UsaHipoglucemiantes = a.UsaHipoglucemiantes,
            CaidasUltimoAnio = a.CaidasUltimoAnio, MinutosCaminaSinAyuda = TramoCaminata.MinutosDesdeTramo(a.CaminaSinAyuda),
        };
        var medica = new EvaluacionMedicaPrevia
        {
            Fecha = hoy, DolorToracico = m.DolorToracico, Sincope = m.Sincope, PerdidaPesoMayor10Porciento = m.PerdidaPeso,
            EnfermedadOsteoarticular = m.EnfermedadOsteoarticular, HtaNoControlada = m.HtaNoControlada,
            FracturaReciente = m.FracturaReciente, Observaciones = m.Observaciones,
        };
        paciente.EvaluacionesMedicas.Add(medica);
        paciente.AplicarEvaluacionMedica(medica);

        var funcional = new EvaluacionFuncional
        {
            Fecha = hoy, Tipo = TipoEvaluacion.Ingreso,
            EquilibrioPiesJuntos = f.EquilibrioPiesJuntos, EquilibrioSemitandem = f.EquilibrioSemitandem, EquilibrioTandem = f.EquilibrioTandem,
            Marcha4m = f.Marcha4m, LevantarseSilla = f.LevantarseSilla, MarchaSegundos6m = f.MarchaSegundos6m, TugSegundos = f.TugSegundos,
            SitToStand30s = f.SitToStand30s, EvaBasal = f.EvaBasal, EvaZona = f.EvaZona,
            CaidasUltimoAnio = a.CaidasUltimoAnio, Demencia = f.Demencia,
        };
        paciente.EvaluacionesFuncionales.Add(funcional);

        var clasificacion = ClasificadorVivifrail.Clasificar(funcional.SppbTotal, paciente.Antecedente.MinutosCaminaSinAyuda, funcional.CriteriosRiesgo);

        Guid? planId = null;
        var componenteE = clasificacion.ComponenteE;
        string? motivo = null;
        if (paciente.Estado == EstadoPaciente.EnEspera)
            motivo = "La evaluación médica previa tiene contraindicaciones: el paciente queda en espera hasta contar con autorización médica.";
        else
        {
            // Lo que la consulta tiene habilitado (Configuración) condiciona el plan.
            if (!cfg.ProgramasHabilitados.Contains(clasificacion.Programa))
                throw Extensiones.Error("programa", $"El programa {clasificacion.Programa} no está habilitado en la configuración de la consulta.");
            if (dto.Plan.BloqueAdicional == "Isometricos" && !cfg.IsometricosHabilitados)
                throw Extensiones.Error("plan.bloqueAdicional", "Los ejercicios isométricos no están habilitados en la configuración de la consulta.");
            componenteE = clasificacion.ComponenteE && cfg.ComponenteEHabilitado;
            var plan = new PlanTratamiento
            {
                Programa = clasificacion.Programa, ComponenteE = componenteE,
                DuracionCicloSemanas = cfg.DuracionCicloSemanas, SesionesSupervisadasPorSemana = dto.Plan.SesionesPorSemana,
                SemanaActual = 1, FechaInicio = dto.Plan.FechaInicio,
                BloqueIsometricosTendinopatia = dto.Plan.BloqueAdicional == "Isometricos",
                BloqueAdicionalDescripcion = dto.Plan.BloqueAdicional == "Otro" ? dto.Plan.BloqueAdicionalDescripcion : null,
            };
            foreach (var t in (dto.Plan.Objetivos ?? []).Where(t => !string.IsNullOrWhiteSpace(t)))
                plan.Objetivos.Add(new ObjetivoTratamiento { Texto = t.Trim() });
            paciente.Planes.Add(plan);
            planId = plan.Id;
        }

        await pacientes.AgregarAsync(paciente, ct);
        await uow.GuardarCambiosAsync(ct);
        return new IngresoResultadoDto(paciente.Id, planId, paciente.Estado.ToString(), funcional.SppbTotal,
            clasificacion.Programa.ToString(), componenteE, motivo);
    }
}
