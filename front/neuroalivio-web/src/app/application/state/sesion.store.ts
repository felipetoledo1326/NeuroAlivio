import { Injectable, inject, signal } from '@angular/core';
import { Sesion } from '@domain/index';
import { RegistrarSesion } from '../use-cases/registrar-sesion.use-case';

@Injectable({ providedIn: 'root' })
export class SesionStore {
  private readonly registrarSesion = inject(RegistrarSesion);
  private readonly _guardando = signal(false);
  private readonly _enCola = signal(false);

  readonly guardando = this._guardando.asReadonly();
  /** true si la última sesión quedó en la cola offline. */
  readonly enCola = this._enCola.asReadonly();

  async registrar(sesion: Sesion): Promise<void> {
    this._guardando.set(true);
    try {
      const r = await this.registrarSesion.ejecutar(sesion);
      this._enCola.set(r.enCola);
    } finally {
      this._guardando.set(false);
    }
  }
}
