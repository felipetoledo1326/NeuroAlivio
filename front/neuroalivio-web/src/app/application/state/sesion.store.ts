import { Injectable, inject, signal } from '@angular/core';
import { Sesion, SesionPreparacion } from '@domain/index';
import { ConfiguracionStore } from './configuracion.store';
import { PrepararSesion } from '../use-cases/preparar-sesion.use-case';
import { RegistrarSesion } from '../use-cases/registrar-sesion.use-case';

@Injectable({ providedIn: 'root' })
export class SesionStore {
  private readonly registrarSesion = inject(RegistrarSesion);
  private readonly prepararSesion = inject(PrepararSesion);
  private readonly configuracion = inject(ConfiguracionStore);

  private readonly _guardando = signal(false);
  private readonly _enCola = signal(false);
  private readonly _guardada = signal(false);
  private readonly _preparacion = signal<SesionPreparacion | null>(null);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly guardando = this._guardando.asReadonly();
  /** true si la última sesión quedó en la cola offline. */
  readonly enCola = this._enCola.asReadonly();
  readonly guardada = this._guardada.asReadonly();
  readonly preparacion = this._preparacion.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();

  async preparar(pacienteId: string): Promise<void> {
    this._cargando.set(true);
    this._error.set(null);
    this._guardada.set(false);
    this._preparacion.set(null);
    try {
      const p = await this.prepararSesion.ejecutar(pacienteId);
      this._preparacion.set(p);
      if (!p) this._error.set('El paciente no existe o no tiene un plan de tratamiento activo.');
    } catch {
      this._error.set('No se pudo preparar la sesión.');
    } finally {
      this._cargando.set(false);
    }
  }

  async registrar(sesion: Sesion): Promise<boolean> {
    this._guardando.set(true);
    this._error.set(null);
    const permitirCola = this.configuracion.config()?.trabajoSinConexion ?? true;
    try {
      // Sin configuración cargada se conserva el comportamiento offline por defecto.
      const r = await this.registrarSesion.ejecutar(sesion, permitirCola);
      this._enCola.set(r.enCola);
      this._guardada.set(true);
      return true;
    } catch (e) {
      this._error.set(
        e instanceof Error
          ? e.message
          : permitirCola
            ? 'No se pudo registrar la sesión.'
            : 'No se pudo registrar la sesión. Revisa tu conexión: el trabajo sin conexión está desactivado en la configuración.',
      );
      return false;
    } finally {
      this._guardando.set(false);
    }
  }
}
