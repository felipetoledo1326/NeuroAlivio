import { Injectable, inject, signal } from '@angular/core';
import { AutorizacionMedica, ErrorValidacion, PacienteFicha } from '@domain/index';
import { AutorizarPaciente } from '../use-cases/autorizar-paciente.use-case';
import { MarcarObjetivo, ObtenerFicha } from '../use-cases/obtener-ficha.use-case';

@Injectable({ providedIn: 'root' })
export class FichaStore {
  private readonly obtenerFicha = inject(ObtenerFicha);
  private readonly marcarObjetivo = inject(MarcarObjetivo);
  private readonly autorizarPaciente = inject(AutorizarPaciente);

  private readonly _ficha = signal<PacienteFicha | null>(null);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly ficha = this._ficha.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();
  private readonly _autorizando = signal(false);
  private readonly _erroresAutorizacion = signal<string[]>([]);
  readonly autorizando = this._autorizando.asReadonly();
  readonly erroresAutorizacion = this._erroresAutorizacion.asReadonly();

  /** Autoriza al paciente en espera y recarga la ficha. Devuelve true si se registró. */
  async autorizar(id: string, autorizacion: AutorizacionMedica): Promise<boolean> {
    this._autorizando.set(true);
    this._erroresAutorizacion.set([]);
    try {
      await this.autorizarPaciente.ejecutar(id, autorizacion);
    } catch (e) {
      this._erroresAutorizacion.set(
        e instanceof ErrorValidacion ? e.mensajes() : ['No se pudo registrar la autorización.'],
      );
      return false;
    } finally {
      this._autorizando.set(false);
    }
    await this.cargar(id);
    return true;
  }

  async cargar(id: string): Promise<void> {
    this._cargando.set(true);
    this._error.set(null);
    this._ficha.set(null);
    try {
      const f = await this.obtenerFicha.ejecutar(id);
      this._ficha.set(f);
      if (!f) this._error.set('No se encontró la ficha del paciente.');
    } catch {
      this._error.set('No se pudo cargar la ficha.');
    } finally {
      this._cargando.set(false);
    }
  }

  async alternarObjetivo(objetivoId: string, logrado: boolean): Promise<void> {
    try {
      const o = await this.marcarObjetivo.ejecutar(objetivoId, logrado);
      this._ficha.update((f) =>
        f ? { ...f, objetivos: f.objetivos.map((x) => (x.id === o.id ? o : x)) } : f,
      );
    } catch {
      this._error.set('No se pudo actualizar el objetivo.');
    }
  }
}
