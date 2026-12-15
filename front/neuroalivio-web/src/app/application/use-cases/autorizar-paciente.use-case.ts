import { Injectable, inject } from '@angular/core';
import { AutorizacionMedica, ErrorValidacion, IngresoResultado, PacienteRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class AutorizarPaciente {
  private readonly repo = inject(PacienteRepository);

  /** Valida lo evidente en el cliente (mismas reglas que el back) y registra la autorización médica. */
  async ejecutar(pacienteId: string, a: AutorizacionMedica): Promise<IngresoResultado> {
    const errores: Record<string, string[]> = {};
    if (!a.medicoAutoriza.trim()) errores['medicoAutoriza'] = ['Indica quién autoriza.'];
    if (!a.plan.fechaInicio) errores['fechaInicio'] = ['Indica la fecha de inicio.'];
    if (a.plan.sesionesPorSemana < 1 || a.plan.sesionesPorSemana > 5)
      errores['sesiones'] = ['Las sesiones por semana deben ser entre 1 y 5.'];
    if (a.plan.bloqueAdicional === 'Otro' && !a.plan.bloqueAdicionalDescripcion?.trim())
      errores['bloque'] = ['Describe el bloque adicional.'];
    if (Object.keys(errores).length) throw new ErrorValidacion(errores);
    return this.repo.autorizarMedicamente(pacienteId, a);
  }
}
