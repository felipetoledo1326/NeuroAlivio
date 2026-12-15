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

/** Cita tal como se muestra en la grilla de agenda. Programa/semana solo llegan a roles clínicos. */
export interface CitaAgenda {
  id: string;
  pacienteId: string | null;
  pacienteNombre: string | null;
  iniciales: string | null;
  tipo: TipoCita;
  inicio: Date;
  fin: Date;
  confirmacion: EstadoConfirmacion;
  recordatorioWhatsApp: boolean;
  avisarCuidador: boolean;
  repite: boolean;
  sincronizarCalendario: boolean;
  programa: string | null;
  semana: number | null;
  duracionCiclo: number | null;
}
