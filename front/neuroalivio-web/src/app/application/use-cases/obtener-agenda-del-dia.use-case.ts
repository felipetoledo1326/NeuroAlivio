import { Injectable, inject } from '@angular/core';
import { AgendaRepository, Cita } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerAgendaDelDia {
  private readonly repo = inject(AgendaRepository);

  ejecutar(fecha: Date): Promise<Cita[]> {
    return this.repo.obtenerDelDia(fecha);
  }
}
