import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CohorteFila, PeriodoReporte, ReportePaciente, ReporteRepository } from '@domain/index';
import { apiUrl } from './api-url';

@Injectable()
export class ReporteHttpRepository extends ReporteRepository {
  private readonly http = inject(HttpClient);

  cohorte(): Promise<CohorteFila[]> {
    return firstValueFrom(this.http.get<CohorteFila[]>(apiUrl('/reportes/cohorte')));
  }

  async porPaciente(id: string, periodo: PeriodoReporte): Promise<ReportePaciente | null> {
    try {
      return await firstValueFrom(
        this.http.get<ReportePaciente>(apiUrl(`/reportes/pacientes/${id}`), {
          params: new HttpParams().set('periodo', periodo),
        }),
      );
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) return null;
      throw e;
    }
  }
}
