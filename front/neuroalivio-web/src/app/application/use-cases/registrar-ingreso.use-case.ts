import { Injectable, inject } from '@angular/core';
import {
  ErrorValidacion,
  IngresoResultado,
  NuevoPaciente,
  PacienteRepository,
  Rut,
} from '@domain/index';

@Injectable({ providedIn: 'root' })
export class RegistrarIngreso {
  private readonly repo = inject(PacienteRepository);

  /** Valida lo evidente en el cliente (mismas reglas que el back) y registra el ingreso. */
  async ejecutar(nuevo: NuevoPaciente): Promise<IngresoResultado> {
    const errores: Record<string, string[]> = {};
    if (!Rut.esValido(nuevo.rut)) errores['rut'] = ['RUT inválido (revisa el dígito verificador).'];
    if (!nuevo.consentimiento) errores['consentimiento'] = ['Se requiere el consentimiento del paciente.'];
    const f = nuevo.evaluacionFuncional;
    if (f.equilibrioSemitandem === 1 && f.equilibrioPiesJuntos === 0)
      errores['equilibrio'] = ['No se puede puntuar semi-tándem si no logró pies juntos.'];
    if (f.equilibrioTandem > 0 && f.equilibrioSemitandem === 0)
      (errores['equilibrio'] ??= []).push('No se puede puntuar tándem si no logró semi-tándem.');
    if (Object.keys(errores).length) throw new ErrorValidacion(errores);
    return this.repo.registrarIngreso(nuevo);
  }
}
