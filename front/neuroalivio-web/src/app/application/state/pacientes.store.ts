import { Injectable, computed, inject, signal } from '@angular/core';
import { Paciente } from '@domain/index';
import { ObtenerPacientes } from '../use-cases/obtener-pacientes.use-case';

@Injectable({ providedIn: 'root' })
export class PacientesStore {
  private readonly obtenerPacientes = inject(ObtenerPacientes);

  private readonly _pacientes = signal<Paciente[]>([]);
  private readonly _total = signal(0);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly pacientes = this._pacientes.asReadonly();
  readonly total = this._total.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();
  readonly vacio = computed(() => !this._cargando() && this._pacientes().length === 0);

  async cargar(pagina = 1, tamanoPagina = 20): Promise<void> {
    this._cargando.set(true);
    this._error.set(null);
    try {
      const r = await this.obtenerPacientes.ejecutar(pagina, tamanoPagina);
      this._pacientes.set(r.items);
      this._total.set(r.total);
    } catch {
      this._error.set('No se pudo cargar la lista de pacientes.');
    } finally {
      this._cargando.set(false);
    }
  }
}
