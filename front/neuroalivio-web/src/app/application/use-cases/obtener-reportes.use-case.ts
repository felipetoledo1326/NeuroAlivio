import { Injectable, inject } from '@angular/core';
import { CohorteFila, PeriodoReporte, ReportePaciente, ReporteRepository } from '@domain/index';

@Injectable({ providedIn: 'root' })
export class ObtenerReportes {
  private readonly repo = inject(ReporteRepository);

  cohorte(): Promise<CohorteFila[]> {
    return this.repo.cohorte();
  }

  porPaciente(id: string, periodo: PeriodoReporte): Promise<ReportePaciente | null> {
    return this.repo.porPaciente(id, periodo);
  }
}
