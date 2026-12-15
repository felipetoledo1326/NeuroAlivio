export interface SignosVitalesDto {
  paSistolica: number;
  paDiastolica: number;
  fc: number;
  spo2: number;
  borg: number;
}

export interface SesionDto {
  id: string;
  pacienteId: string;
  planId: string;
  semana: number;
  numeroSesion: number;
  fecha: string;
  dosificacion: string;
  signosPre: SignosVitalesDto;
  signosPost: SignosVitalesDto | null;
  evaBasal: number;
  evaPost: number | null;
  banderasRojas: string[];
  estado: string;
  observaciones: string;
  indicacionesDomicilio: string;
  ejercicios: { ejercicioId: string; dosisIndicada: string; logrado: string }[];
}
