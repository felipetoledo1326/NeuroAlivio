import { Injectable, inject } from '@angular/core';
import { AgendaRepository, Cita, DURACION_MAXIMA_CITA_MIN, ErrorValidacion, TipoCita } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class AgendarCita {
  private readonly repo = inject(AgendaRepository);

  ejecutar(cita: Cita): Promise<Cita> {
    const errores: string[] = [];
    if (!(cita.fin > cita.inicio)) errores.push('El fin debe ser posterior al inicio.');
    if (cita.fin > cita.inicio && (cita.fin.getTime() - cita.inicio.getTime()) / 60000 > DURACION_MAXIMA_CITA_MIN)
      errores.push(`Una cita no puede durar más de ${DURACION_MAXIMA_CITA_MIN / 60} horas.`);
    if (cita.tipo !== TipoCita.Bloqueo && !cita.pacienteId)
      errores.push('Una cita que no es bloqueo requiere paciente.');
    if (errores.length) throw new ErrorValidacion({ cita: errores });
    return this.repo.crear(cita);
  }
}
