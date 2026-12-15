import { EstadoConfirmacion, TipoCita } from '../enums';

export interface Cita {
  id: string;
  pacienteId: string | null;
  tipo: TipoCita;
  inicio: Date;
  fin: Date;
  confirmacion: EstadoConfirmacion;
  recordatorioWhatsApp: boolean;
  avisarCuidador: boolean;
  repetirSemanalmenteHastaFinCiclo: boolean;
  sincronizarCalendario: boolean;
}
