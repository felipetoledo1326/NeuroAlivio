import { Injectable, inject, signal } from '@angular/core';
import { Configuracion, ErrorValidacion } from '@domain/index';
import { GestionarConfiguracion } from '../use-cases/configuracion.use-case';

@Injectable({ providedIn: 'root' })
export class ConfiguracionStore {
  private readonly gestionar = inject(GestionarConfiguracion);

  private readonly _config = signal<Configuracion | null>(null);
  private readonly _cargando = signal(false);
  private readonly _errores = signal<string[]>([]);
  private readonly _guardado = signal(false);

  readonly config = this._config.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly errores = this._errores.asReadonly();
  readonly guardado = this._guardado.asReadonly();

  async cargar(): Promise<void> {
    this._cargando.set(true);
    this._errores.set([]);
    try {
      this._config.set(await this.gestionar.obtener());
    } catch {
      this._errores.set(['No se pudo cargar la configuración.']);
    } finally {
      this._cargando.set(false);
    }
  }

  async guardar(c: Configuracion): Promise<void> {
    this._errores.set([]);
    this._guardado.set(false);
    try {
      this._config.set(await this.gestionar.guardar(c));
      this._guardado.set(true);
    } catch (e) {
      this._errores.set(e instanceof ErrorValidacion ? e.mensajes() : ['No se pudo guardar.']);
    }
  }

  async actualizarUmbral(clave: string, valor: number): Promise<void> {
    this._errores.set([]);
    try {
      const u = await this.gestionar.actualizarUmbral(clave, valor);
      this._config.update((c) =>
        c ? { ...c, umbrales: c.umbrales.map((x) => (x.clave === u.clave ? u : x)) } : c,
      );
      this._guardado.set(true);
    } catch {
      this._errores.set(['No se pudo actualizar el umbral.']);
    }
  }
}
