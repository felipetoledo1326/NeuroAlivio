import { Injectable, inject, signal } from '@angular/core';
import { Cita } from '@domain/index';
import { ObtenerAgendaDelDia } from '../use-cases/obtener-agenda-del-dia.use-case';

@Injectable({ providedIn: 'root' })
export class AgendaStore {
  private readonly obtenerAgenda = inject(ObtenerAgendaDelDia);
  private readonly _citas = signal<Cita[]>([]);
  private readonly _cargando = signal(false);

  readonly citas = this._citas.asReadonly();
  readonly cargando = this._cargando.asReadonly();

  async cargarDia(fecha: Date): Promise<void> {
    this._cargando.set(true);
    try {
      this._citas.set(await this.obtenerAgenda.ejecutar(fecha));
    } finally {
      this._cargando.set(false);
    }
  }
}
