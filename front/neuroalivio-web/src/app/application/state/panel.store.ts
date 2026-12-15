import { Injectable, inject, signal } from '@angular/core';
import { Panel } from '@domain/index';
import { ObtenerPanel } from '../use-cases/obtener-panel.use-case';

@Injectable({ providedIn: 'root' })
export class PanelStore {
  private readonly obtenerPanel = inject(ObtenerPanel);

  private readonly _panel = signal<Panel | null>(null);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly panel = this._panel.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();

  async cargar(): Promise<void> {
    this._cargando.set(true);
    this._error.set(null);
    try {
      this._panel.set(await this.obtenerPanel.ejecutar());
    } catch {
      this._error.set('No se pudo cargar el panel.');
    } finally {
      this._cargando.set(false);
    }
  }
}
