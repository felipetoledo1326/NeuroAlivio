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
