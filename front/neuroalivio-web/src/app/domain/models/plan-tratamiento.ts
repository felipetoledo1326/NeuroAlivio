import { ProgramaVivifrail } from '../enums';

export interface PlanTratamiento {
  id: string;
  pacienteId: string;
  programa: ProgramaVivifrail;
  componenteE: boolean;
  duracionCicloSemanas: number;
  sesionesSupervisadasPorSemana: number;
  semanaActual: number;
  bloqueIsometricosTendinopatia: boolean;
  objetivos: string;
}
