export interface CitaDto {
  id: string;
  pacienteId: string | null;
  tipo: string;
  inicio: string;
  fin: string;
  confirmacion: string;
  recordatorioWhatsApp: boolean;
  avisarCuidador: boolean;
  repetirSemanalmenteHastaFinCiclo: boolean;
  sincronizarCalendario: boolean;
}

export interface CitaAgendaDto {
  id: string;
  pacienteId: string | null;
  pacienteNombre: string | null;
  iniciales: string | null;
  tipo: string;
  inicio: string;
  fin: string;
  confirmacion: string;
  recordatorioWhatsApp: boolean;
  avisarCuidador: boolean;
  repite: boolean;
  sincronizarCalendario: boolean;
  programa: string | null;
  semana: number | null;
  duracionCiclo: number | null;
}
