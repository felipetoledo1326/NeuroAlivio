import { Injectable, inject } from '@angular/core';
import { AgendaRepository, Cita, TipoCita } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class AgendarCita {
  private readonly repo = inject(AgendaRepository);

  ejecutar(cita: Cita): Promise<Cita> {
    if (cita.fin <= cita.inicio) throw new Error('El fin debe ser posterior al inicio.');
    if (cita.tipo !== TipoCita.Bloqueo && !cita.pacienteId) {
      throw new Error('Una cita que no es bloqueo requiere paciente.');
    }
    return this.repo.crear(cita);
  }
}
