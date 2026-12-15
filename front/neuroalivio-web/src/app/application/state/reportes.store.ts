import { Injectable, computed, inject, signal } from '@angular/core';
import { CohorteFila, PeriodoReporte, RedactorResumen, ReportePaciente } from '@domain/index';
import { ObtenerReportes } from '../use-cases/obtener-reportes.use-case';

@Injectable({ providedIn: 'root' })
export class ReportesStore {
  private readonly reportes = inject(ObtenerReportes);

  private readonly _cohorte = signal<CohorteFila[]>([]);
  private readonly _reporte = signal<ReportePaciente | null>(null);
  private readonly _periodo = signal<PeriodoReporte>('mes');
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly cohorte = this._cohorte.asReadonly();
  readonly reporte = this._reporte.asReadonly();
  readonly periodo = this._periodo.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();
  readonly resumen = computed(() => {
    const r = this._reporte();
    return r ? { texto: RedactorResumen.resumen(r), recomendaciones: RedactorResumen.recomendaciones(r) } : null;
  });

  async cargarCohorte(): Promise<void> {
    this._cargando.set(true);
    this._error.set(null);
    try {
      this._cohorte.set(await this.reportes.cohorte());
    } catch {
      this._error.set('No se pudieron cargar los reportes.');
    } finally {
      this._cargando.set(false);
    }
  }

  async abrirPaciente(id: string, periodo: PeriodoReporte = this._periodo()): Promise<void> {
    this._periodo.set(periodo);
    this._cargando.set(true);
    this._error.set(null);
    try {
      this._reporte.set(await this.reportes.porPaciente(id, periodo));
    } catch {
      this._error.set('No se pudo cargar el reporte del paciente.');
    } finally {
      this._cargando.set(false);
    }
  }

  cerrarPaciente(): void {
    this._reporte.set(null);
  }
}
