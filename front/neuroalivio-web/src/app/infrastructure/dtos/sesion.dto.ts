export interface SignosVitalesDto {
  paSistolica: number | null;
  paDiastolica: number | null;
  fc: number | null;
  spo2: number | null;
  borg: number | null;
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
  evaBasal: number | null;
  evaPost: number | null;
  banderasRojas: string[];
  estado: string;
  observaciones: string | null;
  indicacionesDomicilio: string | null;
  ejercicios: { ejercicioId: string; dosisIndicada: string | null; logrado: string }[];
  avanzaSemana?: boolean;
}
