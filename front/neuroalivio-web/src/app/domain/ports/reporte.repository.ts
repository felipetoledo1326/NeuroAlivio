import { CohorteFila, PeriodoReporte, ReportePaciente } from '../models';

export abstract class ReporteRepository {
  abstract cohorte(): Promise<CohorteFila[]>;
  abstract porPaciente(pacienteId: string, periodo: PeriodoReporte): Promise<ReportePaciente | null>;
}
