import { Injectable, inject, signal } from '@angular/core';
import { ErrorValidacion, IngresoResultado, NuevoPaciente } from '@domain/index';
import { RegistrarIngreso } from '../use-cases/registrar-ingreso.use-case';

@Injectable({ providedIn: 'root' })
export class IngresoStore {
  private readonly registrarIngreso = inject(RegistrarIngreso);

  private readonly _enviando = signal(false);
  private readonly _errores = signal<string[]>([]);
  private readonly _resultado = signal<IngresoResultado | null>(null);

  readonly enviando = this._enviando.asReadonly();
  readonly errores = this._errores.asReadonly();
  readonly resultado = this._resultado.asReadonly();

  reiniciar(): void {
    this._errores.set([]);
    this._resultado.set(null);
  }

  async registrar(nuevo: NuevoPaciente): Promise<boolean> {
    this._enviando.set(true);
    this._errores.set([]);
    try {
      this._resultado.set(await this.registrarIngreso.ejecutar(nuevo));
      return true;
    } catch (e) {
      this._errores.set(
        e instanceof ErrorValidacion ? e.mensajes() : ['No se pudo registrar el ingreso.'],
      );
      return false;
    } finally {
      this._enviando.set(false);
    }
  }
}
